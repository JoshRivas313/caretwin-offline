from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db, SourceFile, DataQualityIssue
from app.services.quality_service import run_quality_checks
from app.schemas import QualityIssueOut

router = APIRouter(prefix="/quality", tags=["quality"])


@router.post("/{file_id}/run")
def run_quality(file_id: int, db: Session = Depends(get_db)):
    record = db.query(SourceFile).filter(SourceFile.id == file_id).first()
    if not record:
        raise HTTPException(404, "File not found")
    issues = run_quality_checks(db, file_id)
    return {"file_id": file_id, "issues_found": len(issues), "issues": issues}


@router.get("/{file_id}/issues", response_model=list[QualityIssueOut])
def get_issues(file_id: int, db: Session = Depends(get_db)):
    return db.query(DataQualityIssue).filter(
        DataQualityIssue.source_file_id == file_id
    ).order_by(DataQualityIssue.severity).all()


@router.get("/issues/all", response_model=list[QualityIssueOut])
def get_all_issues(db: Session = Depends(get_db)):
    return db.query(DataQualityIssue).order_by(
        DataQualityIssue.severity, DataQualityIssue.created_at.desc()
    ).limit(200).all()


@router.patch("/issues/{issue_id}/resolve")
def resolve_issue(issue_id: int, db: Session = Depends(get_db)):
    issue = db.query(DataQualityIssue).filter(DataQualityIssue.id == issue_id).first()
    if not issue:
        raise HTTPException(404, "Issue not found")
    issue.status = "resolved"
    db.commit()
    return {"id": issue_id, "status": "resolved"}


@router.get("/stats")
def quality_stats(db: Session = Depends(get_db)):
    from sqlalchemy import func

    total_issues = db.query(DataQualityIssue).filter(DataQualityIssue.status == "open").count()
    critical = db.query(DataQualityIssue).filter(
        DataQualityIssue.status == "open", DataQualityIssue.severity == "critical"
    ).count()
    warnings = db.query(DataQualityIssue).filter(
        DataQualityIssue.status == "open", DataQualityIssue.severity == "warning"
    ).count()

    total_files = db.query(SourceFile).count()
    clean_files = db.query(SourceFile).filter(SourceFile.status == "quality_checked").count()

    # Rough quality score
    if total_files == 0:
        quality_score = 100.0
    else:
        penalty = min(total_issues * 2, 40)  # max 40% penalty
        quality_score = max(0, round(100 - penalty, 1))

    return {
        "total_open_issues": total_issues,
        "critical": critical,
        "warnings": warnings,
        "quality_score": quality_score,
        "files_checked": clean_files,
        "total_files": total_files,
    }
