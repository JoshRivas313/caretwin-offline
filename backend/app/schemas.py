from pydantic import BaseModel
from typing import Optional, List, Any
from datetime import datetime


class SourceFileBase(BaseModel):
    filename: str
    original_filename: str


class SourceFileOut(BaseModel):
    id: int
    filename: str
    original_filename: str
    file_type: Optional[str]
    encoding: Optional[str]
    delimiter: Optional[str]
    row_count: Optional[int]
    col_count: Optional[int]
    null_density: Optional[float]
    duplicate_pct: Optional[float]
    inferred_category: Optional[str]
    header_corrupted: bool
    detected_language: Optional[str] = "en"
    status: str
    upload_time: datetime
    profile_json: Optional[Any]
    columns_json: Optional[Any]

    model_config = {"from_attributes": True}


class ColumnProfile(BaseModel):
    name: str
    normalized_name: str
    dtype: str
    null_pct: float
    unique_count: int
    sample_values: List[Any]
    is_possible_id: bool
    is_possible_date: bool
    is_numeric: bool


class FileProfile(BaseModel):
    file_id: int
    filename: str
    row_count: int
    col_count: int
    encoding: str
    delimiter: str
    null_density: float
    duplicate_pct: float
    inferred_category: str
    header_corrupted: bool
    key_columns: List[str]
    columns: List[ColumnProfile]


class MappingSuggestion(BaseModel):
    source_column: str
    normalized_column: str
    canonical_field: Optional[str]
    confidence: float
    match_method: str
    explanation: str
    sample_values: List[Any]
    status: str = "suggested"


class MappingDecisionOut(BaseModel):
    id: int
    source_file_id: int
    source_column: str
    canonical_field: Optional[str]
    confidence: float
    match_method: str
    explanation: str
    status: str
    human_override: Optional[str]

    model_config = {"from_attributes": True}


class MappingUpdateRequest(BaseModel):
    mapping_id: int
    action: str  # accept, reject, edit
    override_field: Optional[str] = None


class QualityIssueOut(BaseModel):
    id: int
    source_file_id: int
    issue_type: str
    severity: str
    affected_column: Optional[str]
    affected_rows: int
    description: str
    recommended_action: str
    status: str

    model_config = {"from_attributes": True}


class DashboardStats(BaseModel):
    total_files: int
    processed_files: int
    total_rows: int
    global_quality_score: float
    anomalies_count: int
    mapping_confidence: float
    files_by_category: dict
    recent_issues: List[QualityIssueOut]


class CaseSummary(BaseModel):
    case_id: str
    patient_id: str
    trust_score: float
    quality_issues: int
    labs: Optional[Any]
    medications: Optional[Any]
    nursing_notes: Optional[Any]
    icd_ops: Optional[Any]
    epa: Optional[Any]
    device: Optional[Any]
    vitals: Optional[Any] = None
    staff_planning: Optional[Any] = None
