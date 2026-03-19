import re
from typing import List
from rapidfuzz import fuzz
from sqlalchemy.orm import Session

from app.database import SourceFile, MappingDecision
from app.config import CANONICAL_FIELDS, MAPPING_DICTIONARY
from app.services.ingestion_service import normalize_column_name


# ─── Exact dictionary match ─────────────────────────────────────────────────

def _exact_match(norm: str) -> tuple[str | None, float, str]:
    for canonical, synonyms in MAPPING_DICTIONARY.items():
        if norm in synonyms or norm == canonical:
            return canonical, 1.0, "exact_dictionary"
    return None, 0.0, ""


# ─── Regex / pattern match ──────────────────────────────────────────────────

REGEX_PATTERNS = [
    (r"patient.*(id|nr|number|uid)", "patient_id"),
    (r"(case|fall|episode|encounter|visit).*(id|nr)", "case_id"),
    (r"(date|datum|time|timestamp|datetime)", "event_datetime"),
    (r"(sex|gender|geschlecht)", "sex"),
    (r"(age|alter)\b", "age"),
    (r"(icd|diagnos)", "icd_code"),
    (r"(ops|procedure|eingriff)", "ops_code"),
    (r"(drug|medication|medikament|pharma|wirkstoff)", "medication_name"),
    (r"(dose|dosis|dosage)", "medication_dose"),
    (r"(note|notiz|text|bericht|report|free_text)", "note_text"),
    (r"(fall_event|sturz|fall)", "device_fall_event"),
    (r"(movement_index|movement_score)", "device_movement_index"),
    (r"(unit|einheit|uom)", "lab_unit"),
    (r"(ref_low|reference_low|normal_low|_low$)", "lab_ref_low"),
    (r"(ref_high|reference_high|normal_high|_high$)", "lab_ref_high"),
    (r"(flag|abnormal|_flag$)", "lab_flag"),
    (r"(value|result|wert|ergebnis)\b", "lab_value"),
    (r"(spec.?dt|specimen.?date|collection.?date|sample.?date|lab.?date)", "event_datetime"),
    (r"(epa|assessment|pflegediagnose)", "epa_score"),
]


def _regex_match(norm: str) -> tuple[str | None, float, str]:
    for pattern, canonical in REGEX_PATTERNS:
        if re.search(pattern, norm):
            return canonical, 0.85, "regex_pattern"
    return None, 0.0, ""


# ─── Fuzzy match ─────────────────────────────────────────────────────────────

def _fuzzy_match(norm: str) -> tuple[str | None, float, str]:
    best_score = 0
    best_field = None
    all_synonyms: dict[str, str] = {}
    for canonical, synonyms in MAPPING_DICTIONARY.items():
        for s in synonyms:
            all_synonyms[s] = canonical

    for synonym, canonical in all_synonyms.items():
        score = fuzz.token_sort_ratio(norm, synonym) / 100
        if score > best_score:
            best_score = score
            best_field = canonical

    if best_score >= 0.80:
        return best_field, round(best_score * 0.9, 3), "fuzzy"
    return None, 0.0, ""


# ─── Value heuristic ─────────────────────────────────────────────────────────

def _value_heuristic(sample_values: list) -> tuple[str | None, float, str]:
    """Infer field from sample values patterns."""
    non_null = [str(v) for v in sample_values if v is not None and str(v).strip()]
    if not non_null:
        return None, 0.0, ""

    # ICD pattern: letter + 2-3 digits
    icd_pattern = re.compile(r"^[A-Z]\d{2}\.?\d*$")
    if all(icd_pattern.match(v.strip().upper()) for v in non_null[:3]):
        return "icd_code", 0.85, "value_heuristic"

    # CASE-XXXX pattern
    case_pattern = re.compile(r"^(CASE|FALL|PAT|P|C)-?\d+$", re.IGNORECASE)
    if sum(1 for v in non_null if case_pattern.match(v.strip())) > len(non_null) * 0.5:
        return "case_id", 0.80, "value_heuristic"

    # Date pattern
    date_pattern = re.compile(r"\d{4}-\d{2}-\d{2}|\d{2}\.\d{2}\.\d{4}")
    if sum(1 for v in non_null if date_pattern.search(v)) > len(non_null) * 0.6:
        return "event_datetime", 0.85, "value_heuristic"

    return None, 0.0, ""


# ─── Main mapping engine ──────────────────────────────────────────────────────

def map_column(column_info: dict) -> dict:
    norm = column_info["normalized_name"]
    sample_values = column_info.get("sample_values", [])

    strategies = [
        _exact_match(norm),
        _regex_match(norm),
        _fuzzy_match(norm),
        _value_heuristic(sample_values),
    ]

    # Pick best result
    best_field, best_conf, best_method = None, 0.0, "no_match"
    for field, conf, method in strategies:
        if field and conf > best_conf:
            best_field, best_conf, best_method = field, conf, method

    explanation = _build_explanation(norm, best_field, best_conf, best_method, sample_values)

    return {
        "source_column": column_info["name"],
        "normalized_column": norm,
        "canonical_field": best_field,
        "confidence": round(best_conf, 3),
        "match_method": best_method,
        "explanation": explanation,
        "sample_values": sample_values,
        "status": "suggested",
    }


def _build_explanation(norm: str, field: str | None, conf: float, method: str, samples: list) -> str:
    if not field:
        return f"No canonical match found for '{norm}'. Manual review required."
    sample_str = ", ".join([str(s) for s in samples[:3]]) if samples else "n/a"
    confidence_label = "high" if conf >= 0.9 else "medium" if conf >= 0.75 else "low"
    return (
        f"Column '{norm}' mapped to '{field}' via {method} "
        f"(confidence: {confidence_label} {conf:.0%}). "
        f"Sample values: [{sample_str}]."
    )


def run_mapping_for_file(db: Session, file_id: int) -> List[dict]:
    file_record = db.query(SourceFile).filter(SourceFile.id == file_id).first()
    if not file_record or not file_record.columns_json:
        return []

    # Remove old suggestions for this file
    db.query(MappingDecision).filter(MappingDecision.source_file_id == file_id).delete()
    db.commit()

    suggestions = []
    for col_info in file_record.columns_json:
        result = map_column(col_info)
        decision = MappingDecision(
            source_file_id=file_id,
            source_column=result["source_column"],
            normalized_column=result["normalized_column"],
            canonical_field=result["canonical_field"],
            confidence=result["confidence"],
            match_method=result["match_method"],
            explanation=result["explanation"],
            status="suggested",
        )
        db.add(decision)
        suggestions.append(result)

    # Update file status
    file_record.status = "mapped"
    db.commit()

    return suggestions


def update_mapping_decision(db: Session, mapping_id: int, action: str, override_field: str | None = None):
    decision = db.query(MappingDecision).filter(MappingDecision.id == mapping_id).first()
    if not decision:
        return None
    if action == "accept":
        decision.status = "accepted"
    elif action == "reject":
        decision.status = "rejected"
        decision.canonical_field = None
    elif action == "edit" and override_field:
        decision.status = "edited"
        decision.human_override = override_field
        decision.canonical_field = override_field
        decision.confidence = 1.0
        decision.match_method = "human_review"
        decision.explanation = f"Manually set to '{override_field}' by analyst."
    db.commit()
    db.refresh(decision)
    return decision
