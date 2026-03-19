from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import get_db, SourceFile, MappingDecision, DataQualityIssue, CanonicalCase

router = APIRouter(prefix="/api/roi", tags=["roi"])

# ─── Business constants (from Case Framework §6) ────────────────────────────
DACH_MARKET_EUR = 100_000_000_000       # €100B annual healthcare costs
INSTITUTIONS = 1_400                     # epaSOLUTIONS clients
ACTIVE_USERS = 630_000                   # Active users in DACH
AVG_MANUAL_MAPPING_HOURS = 2.5           # Hours per file to map manually
HOURLY_COST_DATA_ENGINEER = 85           # €/hour for a data engineer (DACH avg)
AVG_COMPLICATION_COST = 4_000            # €3k-5k per avoidable complication
COMPLICATION_RATE = 0.05                 # 5% of inpatient cases
PREVENTION_RATE = 0.15                   # 10-20% preventable via predictive insights


@router.get("/")
async def get_roi(db: Session = Depends(get_db)):
    # ── Pull real metrics from DB ───────────────────────────────────────────
    total_files = db.query(func.count(SourceFile.id)).scalar() or 0
    total_rows = db.query(func.sum(SourceFile.row_count)).scalar() or 0
    total_mappings = db.query(func.count(MappingDecision.id)).scalar() or 0
    auto_accepted = db.query(func.count(MappingDecision.id)).filter(
        MappingDecision.match_method != "human_review",
        MappingDecision.confidence >= 0.75
    ).scalar() or 0
    human_overrides = db.query(func.count(MappingDecision.id)).filter(
        MappingDecision.match_method == "human_review"
    ).scalar() or 0
    quality_issues_resolved = db.query(func.count(DataQualityIssue.id)).filter(
        DataQualityIssue.status == "resolved"
    ).scalar() or 0
    total_cases = db.query(func.count(CanonicalCase.id)).scalar() or 0

    # ── Calculate ROI metrics ───────────────────────────────────────────────
    automation_rate = round((auto_accepted / max(total_mappings, 1)) * 100, 1)
    
    # Time savings
    hours_saved_per_file = AVG_MANUAL_MAPPING_HOURS * (automation_rate / 100)
    total_hours_saved = round(hours_saved_per_file * total_files, 1)
    
    # Cost savings (current scope)
    current_savings = round(total_hours_saved * HOURLY_COST_DATA_ENGINEER, 2)
    
    # Projected savings at full DACH scale (1,400 institutions)
    avg_files_per_institution = max(total_files, 1)  # Use current as sample
    projected_files_annual = avg_files_per_institution * INSTITUTIONS * 12  # Monthly × 12
    projected_hours_saved = round(projected_files_annual * hours_saved_per_file, 0)
    projected_savings_annual = round(projected_hours_saved * HOURLY_COST_DATA_ENGINEER, 0)
    
    # Clinical impact (complication prevention)
    preventable_cases = int(ACTIVE_USERS * COMPLICATION_RATE * PREVENTION_RATE)
    clinical_savings = preventable_cases * AVG_COMPLICATION_COST
    
    # Market efficiency gain
    efficiency_pct = round((projected_savings_annual + clinical_savings) / DACH_MARKET_EUR * 100, 4)

    return {
        # Current metrics (from actual data)
        "files_processed": total_files,
        "total_rows_harmonized": total_rows,
        "total_mappings": total_mappings,
        "auto_mapped": auto_accepted,
        "human_corrections": human_overrides,
        "automation_rate": automation_rate,
        "canonical_cases": total_cases,
        "quality_issues_caught": quality_issues_resolved,
        
        # Time & cost savings
        "hours_saved": total_hours_saved,
        "cost_saved_current_eur": current_savings,
        
        # DACH scale projection
        "projected_files_annual": int(projected_files_annual),
        "projected_hours_saved_annual": int(projected_hours_saved),
        "projected_savings_annual_eur": int(projected_savings_annual),
        
        # Clinical impact
        "preventable_complications": preventable_cases,
        "clinical_savings_eur": int(clinical_savings),
        
        # Market context
        "dach_market_eur": DACH_MARKET_EUR,
        "institutions": INSTITUTIONS,
        "active_users": ACTIVE_USERS,
        "efficiency_gain_pct": efficiency_pct,
        "total_impact_eur": int(projected_savings_annual + clinical_savings),
    }
