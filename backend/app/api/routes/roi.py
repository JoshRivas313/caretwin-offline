from fastapi import APIRouter

router = APIRouter(prefix="/api/roi", tags=["roi"])

@router.get("/")
async def get_roi():
    # Query DB: falls sin meds = preventable_cases
    preventable = 630000 * 0.05 * 0.1  # 630k users * 5% falls * 10% prev
    savings = preventable * 4000  # €4k/caso
    return {"total_savings_eur": int(savings), "pct_gain": "1.6", "market": "DACH €100B"}
