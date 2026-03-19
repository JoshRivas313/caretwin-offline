import os
import uuid
import aiofiles
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db, SourceFile
from app.config import UPLOAD_DIR
from app.services.ingestion_service import ingest_file, save_file_record
from app.services.mapping_service import run_mapping_for_file
from app.services.quality_service import run_quality_checks
from app.schemas import SourceFileOut

router = APIRouter(prefix="/ingestion", tags=["ingestion"])


@router.post("/upload", response_model=SourceFileOut)
async def upload_file(file: UploadFile = File(...), db: Session = Depends(get_db)):
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in (".csv", ".xlsx", ".xls", ".txt", ".pdf", ".docx"):
        raise HTTPException(400, f"Unsupported file type: {ext}")

    unique_name = f"{uuid.uuid4().hex}{ext}"
    file_path = os.path.join(UPLOAD_DIR, unique_name)

    async with aiofiles.open(file_path, "wb") as out:
        content = await file.read()
        await out.write(content)

    try:
        profile = ingest_file(file_path, file.filename)
    except Exception as e:
        os.remove(file_path)
        raise HTTPException(422, f"Could not parse file: {e}")

    record = save_file_record(db, file_path, file.filename, profile)
    return record


@router.post("/{file_id}/process")
def process_file(file_id: int, db: Session = Depends(get_db)):
    """Run mapping + quality checks on an already-uploaded file."""
    record = db.query(SourceFile).filter(SourceFile.id == file_id).first()
    if not record:
        raise HTTPException(404, "File not found")

    mappings = run_mapping_for_file(db, file_id)
    issues = run_quality_checks(db, file_id)

    return {
        "file_id": file_id,
        "mappings_generated": len(mappings),
        "issues_found": len(issues),
        "status": "processed",
    }


@router.get("/files", response_model=list[SourceFileOut])
def list_files(db: Session = Depends(get_db)):
    return db.query(SourceFile).order_by(SourceFile.upload_time.desc()).all()


@router.get("/files/{file_id}", response_model=SourceFileOut)
def get_file(file_id: int, db: Session = Depends(get_db)):
    record = db.query(SourceFile).filter(SourceFile.id == file_id).first()
    if not record:
        raise HTTPException(404, "File not found")
    return record


@router.delete("/files/{file_id}")
def delete_file(file_id: int, db: Session = Depends(get_db)):
    record = db.query(SourceFile).filter(SourceFile.id == file_id).first()
    if not record:
        raise HTTPException(404, "File not found")
    if record.file_path and os.path.exists(record.file_path):
        os.remove(record.file_path)
    db.delete(record)
    db.commit()
    return {"deleted": file_id}
