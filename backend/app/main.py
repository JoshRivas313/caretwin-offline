from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import init_db
from app.api.routes import ingestion, mapping, quality, cases, roi, anomalies

app = FastAPI(
    title="CareTwin Offline — Smart Health Data Mapping API",
    description="Offline-first healthcare data harmonization engine for START Hack 2026.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ingestion.router)
app.include_router(mapping.router)
app.include_router(quality.router)
app.include_router(cases.router)
app.include_router(roi.router)
app.include_router(anomalies.router)


@app.on_event("startup")
def startup():
    init_db()


@app.get("/health")
def health():
    return {"status": "ok", "app": "CareTwin Offline", "version": "1.0.0"}
