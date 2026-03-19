import re
import io
import pandas as pd
from sqlalchemy.orm import Session

from app.database import SourceFile, CanonicalCase, CanonicalPatient, MappingDecision
from app.services.multilingual_nlp import multilingual_extract

_CASE_NORM = re.compile(r"[^a-z0-9]", re.IGNORECASE)


def normalize_id(raw: str) -> str:
    """Normalize an ID: strip prefixes, lowercase, remove separators."""
    if not raw:
        return ""
    s = str(raw).strip()
    # Remove common prefixes like CASE-, FALL-, PAT-, P-
    s = re.sub(r"^(CASE|FALL|PAT|P|C)-?", "", s, flags=re.IGNORECASE)
    s = re.sub(r"[^a-zA-Z0-9]", "", s)
    # Remove leading zeros but keep at least one digit
    s = s.lstrip("0") or "0"
    return s.lower()


def build_canonical_cases(db: Session) -> dict:
    """
    Iterate over all mapped source files, extract case/patient IDs,
    and upsert canonical case records.
    """
    files = db.query(SourceFile).filter(SourceFile.status.in_(["mapped", "quality_checked"])).all()

    case_map: dict[str, dict] = {}

    for sf in files:
        if not sf.file_path:
            continue
        try:
            df = _load_df(sf)
        except Exception:
            continue

        # Find ID columns via mapping decisions
        mappings = {m.source_column: m.canonical_field
                    for m in db.query(MappingDecision)
                    .filter(MappingDecision.source_file_id == sf.id,
                            MappingDecision.status.in_(["suggested", "accepted", "edited"]))
                    .all()}

        reverse = {}
        for src_col, canonical in mappings.items():
            if canonical:
                reverse.setdefault(canonical, src_col)

        patient_col = reverse.get("patient_id")
        case_col = reverse.get("case_id")
        if not case_col:
            # Try to find by column name heuristic
            for c in df.columns:
                if any(k in c.lower() for k in ["case_id", "fall_id", "caseid"]):
                    case_col = c
                    break
        if not case_col:
            continue

        for _, row in df.iterrows():
            raw_case = str(row.get(case_col, "")).strip()
            if not raw_case or raw_case.lower() in {"nan", "none", ""}:
                continue

            norm_case = normalize_id(raw_case)
            raw_patient = str(row.get(patient_col, "")).strip() if patient_col else ""
            norm_patient = normalize_id(raw_patient) if raw_patient else norm_case

            if norm_case not in case_map:
                case_map[norm_case] = {
                    "case_id_normalized": norm_case,
                    "patient_id_normalized": norm_patient,
                    "source_case_ids": set(),
                    "sources": [],
                    "nursing_texts": []
                }
            case_map[norm_case]["source_case_ids"].add(raw_case)
            case_map[norm_case]["sources"].append(sf.inferred_category)
            
            # Acumular textos de notas si es categoría enfermería
            if sf.inferred_category == "nursing":
                note_col = reverse.get("note_text")
                if not note_col:
                    for c in df.columns:
                        if any(k in c.lower() for k in ["note", "text", "bericht", "pflege"]):
                            note_col = c
                            break
                if note_col and note_col in row:
                    text_val = str(row[note_col]).strip()
                    if text_val and text_val.lower() not in {"nan", "none"}:
                        case_map[norm_case]["nursing_texts"].append(text_val)

    # Upsert canonical cases
    created = 0
    updated = 0
    for norm_case, data in case_map.items():
        # Procesar resúmenes multilingües de enfermería con Llama3
        merged_nursing_summary = []
        for text_idx, text_content in enumerate(data.get("nursing_texts", [])):
            if text_idx > 2:  # Limitar para demo a los primeros 3
                break
            nlp_res = multilingual_extract(text_content)
            merged_nursing_summary.append({
                "original_text": text_content,
                "detected_lang": nlp_res.get("detected_lang", "unknown"),
                "symptoms": nlp_res.get("symptoms", []),
                "med_terms_original": nlp_res.get("med_terms", []),
                "mapped_en_schema": nlp_res.get("mapped_fields", []),
                "fall_risk": nlp_res.get("fall_risk", False)
            })

        existing = db.query(CanonicalCase).filter(
            CanonicalCase.case_id_normalized == norm_case
        ).first()
        if existing:
            existing.source_case_ids = list(data["source_case_ids"])
            if merged_nursing_summary:
                existing.nursing_summary = merged_nursing_summary
            updated += 1
        else:
            cc = CanonicalCase(
                case_id_normalized=norm_case,
                patient_id_normalized=data["patient_id_normalized"],
                source_case_ids=list(data["source_case_ids"]),
                nursing_summary=merged_nursing_summary if merged_nursing_summary else None
            )
            db.add(cc)
            created += 1

    db.commit()
    return {"created": created, "updated": updated, "total": len(case_map)}


def get_case_summary(db: Session, case_id_normalized: str) -> dict | None:
    cc = db.query(CanonicalCase).filter(
        CanonicalCase.case_id_normalized == case_id_normalized
    ).first()
    if not cc:
        return None

    from app.database import DataQualityIssue
    issue_count = db.query(DataQualityIssue).filter(
        DataQualityIssue.status == "open"
    ).count()

    return {
        "case_id": cc.case_id_normalized,
        "patient_id": cc.patient_id_normalized,
        "source_case_ids": cc.source_case_ids,
        "trust_score": cc.trust_score,
        "quality_issues": issue_count,
        "labs": cc.labs_summary,
        "medications": cc.medication_summary,
        "nursing_notes": cc.nursing_summary,
        "icd_ops": cc.icd_ops_summary,
        "epa": cc.epa_summary,
        "device": cc.device_summary,
    }


def _load_df(sf: SourceFile) -> pd.DataFrame:
    from app.services.ingestion_service import standardize_missing
    ext = sf.file_type or ""
    if ext in ("csv", "txt"):
        with open(sf.file_path, "rb") as f:
            raw = f.read()
        enc = sf.encoding or "utf-8"
        text = raw.decode(enc, errors="replace")
        delim = sf.delimiter or ","
        df = pd.read_csv(io.StringIO(text), sep=delim, dtype=str,
                         low_memory=False, on_bad_lines="skip")
    else:
        df = pd.read_excel(sf.file_path, dtype=str, engine="openpyxl")
    return standardize_missing(df)
