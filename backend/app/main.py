from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import init_db
from app.api.routes import ingestion, mapping, quality, cases, roi, anomalies
from app.services.data_agent import agent as data_agent

app = FastAPI(
    title="CareTwin Offline — Smart Health Data Mapping API",
    description="Offline-first healthcare data harmonization engine for START Hack 2026.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:3001", "http://127.0.0.1:3001"],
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
    data_agent.start()


@app.on_event("shutdown")
def shutdown():
    data_agent.stop()


@app.get("/health")
def health():
    return {"status": "ok", "app": "CareTwin Offline", "version": "2.0.0"}


@app.get("/agent/status")
def agent_status():
    return {
        "running": data_agent._running,
        "watch_directory": data_agent.stats.get("watch_dir", "uploads/watch/"),
        "files_processed": data_agent.stats["files_processed"],
        "last_file": data_agent.stats["last_file"],
        "errors": data_agent.stats["errors"],
    }

