# CareTwin Offline — Smart Health Data Mapping

> **START Hack 2026 · epaCC Challenge**  
> Offline AI-powered pipeline that ingests heterogeneous healthcare CSVs/XLSXs, semantically maps columns to canonical fields, detects quality anomalies, and unifies patient records — **no internet or external APIs required**.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      CareTwin Offline                        │
├──────────────────────────┬──────────────────────────────────┤
│    Frontend              │    Backend                        │
│    Next.js 16 + React    │    FastAPI + SQLAlchemy           │
│    TypeScript            │    SQLite (caretwin.db)           │
│    Tailwind CSS          │    Python 3.11+                   │
│    Recharts              │                                   │
│    localhost:3000        │    localhost:8000                  │
└──────────────────────────┴──────────────────────────────────┘
              │                          │
              └──────── REST API ─────────┘
```

### Backend Services

| Service | Purpose |
|---|---|
| `ingestion_service` | File parsing, encoding detection, header repair, column profiling |
| `mapping_service` | Semantic column mapping via dictionary + regex + fuzzy (rapidfuzz) + value heuristics |
| `quality_service` | 6 quality rule checks: missing IDs, duplicates, malformed dates, outliers, high nulls, inconsistent ID format |
| `identity_service` | Canonical patient/case resolution by normalizing and merging IDs across sources |

### Frontend Views

| View | Route | Description |
|---|---|---|
| Overview & Upload | `/` | Drag-and-drop upload, file list, metric cards |
| Source Profiling | `/sources` | Column-level data profile with flags and sample values |
| AI Mapping Review | `/mapping` | Accept/edit/reject column→canonical field decisions |
| Quality & Anomalies | `/quality` | Severity-tagged issue list with one-click resolve |
| Unified Cases | `/cases` | Patient case view aggregating all data sources |
| Settings | `/settings` | Mapping thresholds, quality rule configuration |

---

## Folder Structure

```
START-HACK-LEAD/
├── backend/
│   ├── app/
│   │   ├── api/routes/      # ingestion, mapping, quality, cases
│   │   ├── services/        # ingestion, mapping, quality, identity
│   │   ├── database.py      # SQLAlchemy models
│   │   ├── schemas.py       # Pydantic schemas
│   │   ├── config.py        # Constants, canonical fields, mapping dict
│   │   └── main.py          # FastAPI app entry point
│   ├── uploads/             # Uploaded source files (auto-created)
│   ├── caretwin.db          # SQLite database (auto-created)
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── app/             # Next.js App Router pages
│       ├── components/      # Sidebar, TopBar
│       └── lib/api.ts       # Typed API client
├── epaCC-START-Hack-2026/   # Challenge materials
├── Mockups/                 # Original HTML mockups
├── start.ps1                # Launch both services (PowerShell)
├── start_backend.ps1
├── start_frontend.ps1
└── README.md
```

---

## Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+

### Option A — One command (PowerShell)

```powershell
.\start.ps1
```

### Option B — Manual

**Backend:**
```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

**Frontend** (separate terminal):
```powershell
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000** in your browser.

---

## Demo Flow

1. **Upload** — Drop 1–6 CSV/XLSX files (labs, medication, nursing, ICD/OPS, EPA, device)
2. **Process** — Click "Process" on each file to parse and profile columns
3. **Map** — Navigate to AI Mapping; review AI suggestions, accept or override
4. **Quality** — Review detected anomalies; resolve issues as needed
5. **Cases** — Click "Rebuild Cases" to merge records into unified patient views

---

## Supported Data Categories

| Category | Auto-detected signals |
|---|---|
| Laboratory | lab_value, result_value, hemoglobin, creatinine, cholesterol |
| Medication | medication, drug_name, dosage, ATC code |
| Nursing | nursing_note, wound_care, pain_scale, mobility |
| ICD/OPS | diagnosis_code, procedure_code, ICD patterns |
| EPA (Geriatric) | barthel, mini_mental, geriatric, dementia |
| Device / Sensor | heart_rate, blood_pressure, SpO2, temperature |
| Demographics | birth_date, sex, gender, age |

---

## API Reference

Interactive docs at **http://localhost:8000/docs** when backend is running.

Key endpoints:

```
POST   /ingestion/upload           Upload a file
POST   /ingestion/{id}/process     Parse and profile a file
GET    /mapping/{id}/decisions     Get AI mapping suggestions
PATCH  /mapping/decisions/{id}     Accept / reject / edit a mapping
GET    /quality/issues/all         Get all quality issues
PATCH  /quality/issues/{id}/resolve Mark issue resolved
POST   /cases/build                Rebuild unified case records
GET    /cases/                     List all canonical cases
GET    /cases/dashboard/stats      Dashboard metrics
```

---

## Privacy & Security

- **Fully offline** — zero external network requests
- All data stays on the local SQLite database
- No telemetry, no analytics, no cloud storage

---

*Built for START Hack 2026 | epaCC Challenge | CareTwin Team*

## Uso

<!-- Instrucciones de uso -->

## Equipo

<!-- Nombres de los integrantes del equipo -->

## Licencia

MIT
