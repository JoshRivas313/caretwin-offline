from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db, SourceFile, MappingDecision
from app.services.mapping_service import run_mapping_for_file, update_mapping_decision
from app.schemas import MappingDecisionOut, MappingUpdateRequest
from app.config import CANONICAL_FIELDS

router = APIRouter(prefix="/mapping", tags=["mapping"])


@router.post("/{file_id}/run")
def run_mapping(file_id: int, db: Session = Depends(get_db)):
    record = db.query(SourceFile).filter(SourceFile.id == file_id).first()
    if not record:
        raise HTTPException(404, "File not found")
    suggestions = run_mapping_for_file(db, file_id)
    return {"file_id": file_id, "suggestions": suggestions}


@router.get("/{file_id}/decisions", response_model=list[MappingDecisionOut])
def get_decisions(file_id: int, db: Session = Depends(get_db)):
    return db.query(MappingDecision).filter(MappingDecision.source_file_id == file_id).all()


@router.patch("/decisions/{mapping_id}")
def update_decision(mapping_id: int, body: MappingUpdateRequest, db: Session = Depends(get_db)):
    updated = update_mapping_decision(db, mapping_id, body.action, body.override_field)
    if not updated:
        raise HTTPException(404, "Mapping decision not found")
    return {"id": updated.id, "status": updated.status, "canonical_field": updated.canonical_field}


@router.get("/canonical-fields")
def list_canonical_fields():
    return {"fields": CANONICAL_FIELDS}


@router.get("/stats")
def mapping_stats(db: Session = Depends(get_db)):
    total = db.query(MappingDecision).count()
    accepted = db.query(MappingDecision).filter(MappingDecision.status == "accepted").count()
    rejected = db.query(MappingDecision).filter(MappingDecision.status == "rejected").count()
    edited = db.query(MappingDecision).filter(MappingDecision.status == "edited").count()
    suggested = db.query(MappingDecision).filter(MappingDecision.status == "suggested").count()

    # Average confidence of accepted + suggested
    from sqlalchemy import func
    avg_conf = db.query(func.avg(MappingDecision.confidence)).filter(
        MappingDecision.status.in_(["suggested", "accepted", "edited"])
    ).scalar() or 0

    return {
        "total": total,
        "accepted": accepted,
        "rejected": rejected,
        "edited": edited,
        "suggested": suggested,
        "avg_confidence": round(float(avg_conf), 3),
    }
