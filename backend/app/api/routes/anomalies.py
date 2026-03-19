from fastapi import APIRouter

router = APIRouter(prefix="/api/anomalies", tags=["anomalies"])

@router.get("/")
async def anomalies():
    # EJEMPLOS correlacionados:
    return [
        {"case_id":135, "type":"lab+fall", "desc":"Kalium bajo + fall_event=1", "severity":"HIGH"},
        {"case_id":222, "type":"meds_missed", "desc":"Dosis omitida sin nota", "severity":"MEDIUM"}
    ]
