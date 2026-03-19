import os
import io
import re
import csv
import chardet
import pandas as pd
import numpy as np
from typing import Tuple, Optional
from sqlalchemy.orm import Session

from app.database import SourceFile
from app.config import UPLOAD_DIR, MISSING_VALUE_STRINGS
from app.services.multilingual_nlp import detect_lang


# ─── Encoding detection ───────────────────────────────────────────────────────

def detect_encoding(raw: bytes) -> str:
    result = chardet.detect(raw[:100_000])
    encoding = result.get("encoding") or "utf-8"
    # Normalize common aliases
    mapping = {"ascii": "utf-8", "windows-1252": "cp1252", "iso-8859-1": "latin-1"}
    return mapping.get(encoding.lower(), encoding)


# ─── Delimiter detection ──────────────────────────────────────────────────────

def detect_delimiter(sample: str) -> str:
    try:
        dialect = csv.Sniffer().sniff(sample[:4096], delimiters=",;\t|")
        return dialect.delimiter
    except Exception:
        # Fallback: count occurrences
        counts = {d: sample[:4096].count(d) for d in [",", ";", "\t", "|"]}
        return max(counts, key=counts.get)


# ─── Header repair ────────────────────────────────────────────────────────────

def _looks_like_header(row: pd.Series) -> bool:
    """Heuristic: a header row has mostly string-like values, not all numeric."""
    str_count = sum(1 for v in row if isinstance(v, str) and not _is_numeric(str(v)))
    return str_count > len(row) * 0.5


def _is_numeric(val: str) -> bool:
    try:
        float(val.replace(",", "."))
        return True
    except (ValueError, AttributeError):
        return False


def repair_headers(df: pd.DataFrame) -> Tuple[pd.DataFrame, bool]:
    """Detect if the real header is in row 0 or another row and fix it."""
    # If columns are all 'Unnamed' or generic integers, try row 0
    unnamed = all(
        str(c).startswith("Unnamed") or str(c).isdigit()
        for c in df.columns
    )
    if unnamed and len(df) > 0:
        new_header = df.iloc[0]
        df = df[1:].copy()
        df.columns = [str(v).strip() if pd.notna(v) else f"col_{i}"
                      for i, v in enumerate(new_header)]
        df.reset_index(drop=True, inplace=True)
        return df, True
    return df, False


# ─── Column normalization ─────────────────────────────────────────────────────

def normalize_column_name(name: str) -> str:
    n = str(name).strip().lower()
    n = re.sub(r"[^a-z0-9_]", "_", n)
    n = re.sub(r"_+", "_", n).strip("_")
    return n


# ─── Category inference ───────────────────────────────────────────────────────

CATEGORY_SIGNALS = {
    "labs": ["natrium", "kalium", "kreatinin", "crp", "hb", "leukozyten", "lab", "specimen",
             "ref_low", "ref_high", "analyte", "result_value", "lab_value"],
    "medication": ["medication", "drug", "wirkstoff", "dosis", "dose", "pharma", "medikament"],
    "nursing": ["nursing", "note", "notiz", "pflege", "free_text", "documentation", "report"],
    "icd_ops": ["icd", "ops", "diagnose", "procedure", "diagnosis", "icd10"],
    "epa": ["epa", "assessment", "pflegediagnose", "mobility", "fall_risk", "nutrition"],
    "device": ["movement_index", "fall_event", "accel", "pressure_zone", "bed_exit", "impact"],
    "demographics": ["patient", "birth", "sex", "gender", "age", "geschlecht"],
}


def infer_category(columns: list[str]) -> str:
    norm = [normalize_column_name(c) for c in columns]
    col_str = " ".join(norm)
    scores = {}
    for cat, signals in CATEGORY_SIGNALS.items():
        score = sum(1 for s in signals if s in col_str)
        scores[cat] = score
    best = max(scores, key=scores.get)
    return best if scores[best] > 0 else "unknown"


# ─── Missing value normalization ─────────────────────────────────────────────

def standardize_missing(df: pd.DataFrame) -> pd.DataFrame:
    def _clean(val):
        if pd.isna(val):
            return np.nan
        s = str(val).strip().lower()
        if s in MISSING_VALUE_STRINGS:
            return np.nan
        return val
    return df.map(_clean)


# ─── Main ingestion function ──────────────────────────────────────────────────

def ingest_file(file_path: str, original_filename: str) -> dict:
    """Parse a file and return a structured profile dict."""
    ext = os.path.splitext(original_filename)[1].lower()

    with open(file_path, "rb") as f:
        raw = f.read()

    if ext in (".csv", ".txt"):
        encoding = detect_encoding(raw)
        try:
            text = raw.decode(encoding, errors="replace")
        except Exception:
            text = raw.decode("utf-8", errors="replace")
            encoding = "utf-8"

        delimiter = detect_delimiter(text)

        try:
            df = pd.read_csv(io.StringIO(text), sep=delimiter, dtype=str, 
                             low_memory=False, on_bad_lines="skip")
        except Exception:
            df = pd.read_csv(io.StringIO(text), sep=",", dtype=str,
                             low_memory=False, on_bad_lines="skip")

    elif ext in (".xlsx", ".xls"):
        encoding = "utf-8"
        delimiter = "n/a"
        try:
            df = pd.read_excel(file_path, dtype=str, engine="openpyxl")
        except Exception:
            df = pd.read_excel(file_path, dtype=str)
    
    elif ext == ".pdf":
        import PyPDF2
        encoding = "utf-8"
        delimiter = "n/a"
        text = ""
        with open(file_path, "rb") as pdf_file:
            reader = PyPDF2.PdfReader(pdf_file)
            for page in reader.pages:
                text += page.extract_text() + "\n"
        df = pd.DataFrame({"free_text": [text.strip()]})

    elif ext == ".docx":
        import docx
        encoding = "utf-8"
        delimiter = "n/a"
        doc = docx.Document(file_path)
        text = "\n".join([para.text for para in doc.paragraphs])
        df = pd.DataFrame({"free_text": [text.strip()]})

    else:
        raise ValueError(f"Unsupported file type: {ext}")

    # Repair headers if needed
    df, header_corrupted = repair_headers(df)

    # Standardize missing values
    df = standardize_missing(df)

    # Column profiles
    columns_info = []
    for col in df.columns:
        norm = normalize_column_name(col)
        col_data = df[col]
        null_count = col_data.isna().sum()
        null_pct = round(null_count / max(len(col_data), 1) * 100, 2)
        unique_count = col_data.nunique()
        sample = [v for v in col_data.dropna().head(5).tolist()]
        sample = [str(v) for v in sample]

        # Heuristics
        is_id = any(kw in norm for kw in ["id", "nr", "number", "uid", "pid"])
        is_date = any(kw in norm for kw in ["date", "time", "datum", "timestamp"])
        is_num = False
        try:
            numeric_series = pd.to_numeric(col_data.dropna(), errors="coerce")
            if numeric_series.notna().sum() > len(col_data.dropna()) * 0.7:
                is_num = True
        except Exception:
            pass

        columns_info.append({
            "name": col,
            "normalized_name": norm,
            "dtype": "numeric" if is_num else ("datetime" if is_date else "text"),
            "null_pct": null_pct,
            "unique_count": int(unique_count),
            "sample_values": sample,
            "is_possible_id": is_id,
            "is_possible_date": is_date,
            "is_numeric": is_num,
        })

    # Overall null density
    total_cells = df.shape[0] * df.shape[1] if df.shape[1] > 0 else 1
    null_cells = df.isna().sum().sum()
    null_density = round(null_cells / total_cells * 100, 2)

    # Duplicate percentage
    dup_count = df.duplicated().sum()
    dup_pct = round(dup_count / max(len(df), 1) * 100, 2)

    category = infer_category(df.columns.tolist())

    # Detect language from column names + sample data
    all_text = " ".join(df.columns.tolist())
    for c_info in columns_info:
        all_text += " " + " ".join(str(v) for v in c_info.get("sample_values", []))
    detected_language = detect_lang(all_text)

    return {
        "row_count": len(df),
        "col_count": len(df.columns),
        "encoding": encoding,
        "delimiter": delimiter,
        "null_density": null_density,
        "duplicate_pct": dup_pct,
        "inferred_category": category,
        "header_corrupted": header_corrupted,
        "detected_language": detected_language,
        "columns": columns_info,
        "key_columns": [c["name"] for c in columns_info if c["is_possible_id"]],
    }


def save_file_record(db: Session, file_path: str, original_filename: str, profile: dict) -> SourceFile:
    record = SourceFile(
        filename=os.path.basename(file_path),
        original_filename=original_filename,
        file_path=file_path,
        file_type=os.path.splitext(original_filename)[1].lower().strip("."),
        encoding=profile["encoding"],
        delimiter=profile["delimiter"],
        row_count=profile["row_count"],
        col_count=profile["col_count"],
        null_density=profile["null_density"],
        duplicate_pct=profile["duplicate_pct"],
        inferred_category=profile["inferred_category"],
        header_corrupted=profile["header_corrupted"],
        detected_language=profile.get("detected_language", "en"),
        status="profiled",
        profile_json=profile,
        columns_json=profile["columns"],
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record
