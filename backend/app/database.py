from sqlalchemy import create_engine, Column, Integer, String, Float, Text, DateTime, ForeignKey, Boolean, JSON
from sqlalchemy.orm import DeclarativeBase, relationship, sessionmaker
from datetime import datetime
import os

DATABASE_URL = os.environ.get("DATABASE_URL", "sqlite:///./caretwin.db")

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    pass


class SourceFile(Base):
    __tablename__ = "source_files"
    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String, nullable=False)
    original_filename = Column(String, nullable=False)
    file_type = Column(String)
    encoding = Column(String)
    delimiter = Column(String)
    row_count = Column(Integer)
    col_count = Column(Integer)
    null_density = Column(Float)
    duplicate_pct = Column(Float)
    inferred_category = Column(String)
    header_corrupted = Column(Boolean, default=False)
    detected_language = Column(String, default="en")  # de, en, fr, etc.
    status = Column(String, default="uploaded")  # uploaded, profiled, mapped, quality_checked
    upload_time = Column(DateTime, default=datetime.utcnow)
    file_path = Column(String)
    profile_json = Column(JSON)
    columns_json = Column(JSON)

    mapping_decisions = relationship("MappingDecision", back_populates="source_file")
    quality_issues = relationship("DataQualityIssue", back_populates="source_file")


class MappingDecision(Base):
    __tablename__ = "mapping_decisions"
    id = Column(Integer, primary_key=True, index=True)
    source_file_id = Column(Integer, ForeignKey("source_files.id"))
    source_column = Column(String, nullable=False)
    normalized_column = Column(String)
    canonical_field = Column(String)
    confidence = Column(Float)
    match_method = Column(String)  # exact, regex, fuzzy, embedding, heuristic
    explanation = Column(Text)
    status = Column(String, default="suggested")  # suggested, accepted, rejected, edited
    human_override = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)

    source_file = relationship("SourceFile", back_populates="mapping_decisions")


class DataQualityIssue(Base):
    __tablename__ = "data_quality_issues"
    id = Column(Integer, primary_key=True, index=True)
    source_file_id = Column(Integer, ForeignKey("source_files.id"))
    issue_type = Column(String)  # missing_id, duplicate, malformed_date, outlier, cross_source
    severity = Column(String)   # critical, warning, info
    affected_column = Column(String)
    affected_rows = Column(Integer)
    description = Column(Text)
    recommended_action = Column(Text)
    status = Column(String, default="open")  # open, resolved, dismissed
    created_at = Column(DateTime, default=datetime.utcnow)

    source_file = relationship("SourceFile", back_populates="quality_issues")


class CanonicalPatient(Base):
    __tablename__ = "canonical_patients"
    id = Column(Integer, primary_key=True, index=True)
    patient_id_normalized = Column(String, index=True)
    source_patient_ids = Column(JSON)
    trust_score = Column(Float, default=1.0)
    created_at = Column(DateTime, default=datetime.utcnow)


class CanonicalCase(Base):
    __tablename__ = "canonical_cases"
    id = Column(Integer, primary_key=True, index=True)
    case_id_normalized = Column(String, index=True)
    patient_id_normalized = Column(String)
    source_case_ids = Column(JSON)
    labs_summary = Column(JSON)
    medication_summary = Column(JSON)
    nursing_summary = Column(JSON)
    icd_ops_summary = Column(JSON)
    epa_summary = Column(JSON)
    device_summary = Column(JSON)
    vitals_summary = Column(JSON)
    staff_planning_summary = Column(JSON)
    trust_score = Column(Float, default=1.0)
    quality_issues_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


from .staging_models import *

def init_db():
    Base.metadata.create_all(bind=engine)
