from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db, CanonicalCase, SourceFile, DataQualityIssue, MappingDecision
from app.services.identity_service import build_canonical_cases, get_case_summary

router = APIRouter(prefix="/cases", tags=["cases"])


@router.post("/build")
def build_cases(db: Session = Depends(get_db)):
    result = build_canonical_cases(db)
    return result


@router.get("/")
def list_cases(skip: int = 0, limit: int = 50, db: Session = Depends(get_db)):
    from sqlalchemy import func
    cases = db.query(CanonicalCase).offset(skip).limit(limit).all()
    issue_counts = dict(
        db.query(DataQualityIssue.source_file_id, func.count(DataQualityIssue.id))
        .filter(DataQualityIssue.status == "open")
        .group_by(DataQualityIssue.source_file_id)
        .all()
    )
    return [
        {
            "id": c.id,
            "case_id": c.case_id_normalized,
            "patient_id": c.patient_id_normalized,
            "trust_score": c.trust_score,
            "source_ids": c.source_case_ids,
            "quality_issues": issue_counts.get(c.id, 0),
        }
        for c in cases
    ]


@router.get("/{case_id}")
def get_case(case_id: str, db: Session = Depends(get_db)):
    summary = get_case_summary(db, case_id)
    if not summary:
        raise HTTPException(404, f"Case '{case_id}' not found")
    return summary


@router.get("/dashboard/stats")
def dashboard_stats(db: Session = Depends(get_db)):
    from sqlalchemy import func

    total_files = db.query(SourceFile).count()
    total_rows = db.query(func.sum(SourceFile.row_count)).scalar() or 0
    total_cases = db.query(CanonicalCase).count()

    open_issues = db.query(DataQualityIssue).filter(DataQualityIssue.status == "open").count()
    critical_issues = db.query(DataQualityIssue).filter(
        DataQualityIssue.status == "open", DataQualityIssue.severity == "critical"
    ).count()

    avg_confidence = db.query(func.avg(MappingDecision.confidence)).filter(
        MappingDecision.status.in_(["suggested", "accepted", "edited"])
    ).scalar() or 0

    penalty = min(open_issues * 2, 40)
    quality_score = max(0, round(100 - penalty, 1))

    # Category breakdown
    cat_rows = db.query(
        SourceFile.inferred_category, func.count(SourceFile.id)
    ).group_by(SourceFile.inferred_category).all()
    by_category = {cat: count for cat, count in cat_rows}

    recent_issues = db.query(DataQualityIssue).filter(
        DataQualityIssue.status == "open"
    ).order_by(DataQualityIssue.created_at.desc()).limit(5).all()

    return {
        "total_files": total_files,
        "total_rows": int(total_rows),
        "total_cases": total_cases,
        "open_issues": open_issues,
        "critical_issues": critical_issues,
        "quality_score": quality_score,
        "avg_mapping_confidence": round(float(avg_confidence) * 100, 1),
        "by_category": by_category,
        "recent_issues": [
            {
                "id": i.id,
                "type": i.issue_type,
                "severity": i.severity,
                "description": i.description,
            }
            for i in recent_issues
        ],
    }
