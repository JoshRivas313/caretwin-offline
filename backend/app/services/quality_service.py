import io
import re
import pandas as pd
import numpy as np
from sqlalchemy.orm import Session

from app.database import SourceFile, DataQualityIssue
from app.config import MISSING_VALUE_STRINGS
from app.services.ingestion_service import detect_encoding, detect_delimiter, standardize_missing


def _load_df(file_record: SourceFile) -> pd.DataFrame:
    path = file_record.file_path
    ext = file_record.file_type or ""
    if ext in ("csv", "txt"):
        with open(path, "rb") as f:
            raw = f.read()
        enc = file_record.encoding or "utf-8"
        text = raw.decode(enc, errors="replace")
        delim = file_record.delimiter or ","
        df = pd.read_csv(io.StringIO(text), sep=delim, dtype=str,
                         low_memory=False, on_bad_lines="skip")
    else:
        df = pd.read_excel(path, dtype=str, engine="openpyxl")
    return standardize_missing(df)


def run_quality_checks(db: Session, file_id: int) -> list[dict]:
    file_record = db.query(SourceFile).filter(SourceFile.id == file_id).first()
    if not file_record:
        return []

    try:
        df = _load_df(file_record)
    except Exception as e:
        _add_issue(db, file_id, "parse_error", "critical", None, 0,
                   f"Failed to load file for quality checks: {e}",
                   "Re-upload or fix encoding/delimiter.")
        return []

    # Clear old issues for this file
    db.query(DataQualityIssue).filter(DataQualityIssue.source_file_id == file_id).delete()
    db.commit()

    issues = []

    # --- 1. Missing required IDs ----------------------------------------
    id_cols = [c for c in df.columns if any(k in c.lower() for k in ["patient_id", "case_id", "fall_id", "pat_id"])]
    for col in id_cols:
        missing = df[col].isna().sum()
        if missing > 0:
            issues.append(_add_issue(
                db, file_id, "missing_id", "critical", col, int(missing),
                f"Column '{col}' has {missing} missing required identifiers.",
                "Drop rows with missing IDs or investigate source system.",
            ))

    # --- 2. Duplicates ---------------------------------------------------
    dup = df.duplicated().sum()
    if dup > 0:
        issues.append(_add_issue(
            db, file_id, "duplicate_rows", "warning", None, int(dup),
            f"{dup} exact duplicate rows detected.",
            "Remove duplicates; retain latest record where applicable.",
        ))

    # --- 3. Malformed dates ----------------------------------------------
    date_cols = [c for c in df.columns
                 if any(k in c.lower() for k in ["date", "datum", "time", "timestamp"])]
    for col in date_cols:
        valid_series = pd.to_datetime(df[col], errors="coerce")
        bad = valid_series.isna().sum() - df[col].isna().sum()
        if bad > 0:
            issues.append(_add_issue(
                db, file_id, "malformed_date", "warning", col, int(max(bad, 0)),
                f"Column '{col}' contains {bad} unparseable date values.",
                "Standardize date format to ISO 8601 (YYYY-MM-DD).",
            ))

    # --- 4. Numeric outliers (IQR method) --------------------------------
    num_cols = []
    for col in df.columns:
        try:
            s = pd.to_numeric(df[col].dropna(), errors="coerce").dropna()
            if len(s) > 10 and s.std() > 0:
                num_cols.append((col, s))
        except Exception:
            pass

    for col, s in num_cols:
        q1, q3 = s.quantile(0.25), s.quantile(0.75)
        iqr = q3 - q1
        if iqr == 0:
            continue
        lower, upper = q1 - 3 * iqr, q3 + 3 * iqr
        outliers = ((s < lower) | (s > upper)).sum()
        if outliers > 0:
            low_str = f"{lower:.2f}" if np.isfinite(lower) else "—"
            up_str  = f"{upper:.2f}" if np.isfinite(upper) else "—"
            issues.append(_add_issue(
                db, file_id, "outlier", "warning", col, int(outliers),
                f"Column '{col}' has {outliers} statistical outliers (3×IQR rule). "
                f"Range: [{low_str}, {up_str}].",
                "Review outlier values; check unit conversions.",
            ))

    # --- 5. High null density per column ---------------------------------
    for col in df.columns:
        null_pct = df[col].isna().mean() * 100
        if null_pct > 50:
            severity = "critical" if null_pct > 80 else "warning"
            issues.append(_add_issue(
                db, file_id, "high_null_density", severity, col,
                int(df[col].isna().sum()),
                f"Column '{col}' is {null_pct:.1f}% empty.",
                "Investigate if column is required or sparsely populated by design.",
            ))

    # --- 6. ID inconsistency (mixed formats) -----------------------------
    for col in id_cols:
        non_null = df[col].dropna().astype(str)
        # Check mixed numeric and non-numeric
        has_alpha = non_null.str.contains(r"[A-Za-z]").any()
        has_pure_num = non_null.str.match(r"^\d+$").any()
        if has_alpha and has_pure_num:
            issues.append(_add_issue(
                db, file_id, "inconsistent_id_format", "warning", col,
                int(len(non_null)),
                f"Column '{col}' has mixed ID formats (e.g. 'CASE-001' and '001').",
                "Normalize ID format before linking across sources.",
            ))

    # Update file status
    file_record.status = "quality_checked"
    db.commit()

    return issues


def _add_issue(db, file_id, issue_type, severity, column, rows, desc, action):
    issue = DataQualityIssue(
        source_file_id=file_id,
        issue_type=issue_type,
        severity=severity,
        affected_column=column,
        affected_rows=rows,
        description=desc,
        recommended_action=action,
        status="open",
    )
    db.add(issue)
    db.commit()
    db.refresh(issue)
    return {
        "id": issue.id,
        "source_file_id": file_id,
        "issue_type": issue_type,
        "severity": severity,
        "affected_column": column,
        "affected_rows": rows,
        "description": desc,
        "recommended_action": action,
        "status": "open",
    }
