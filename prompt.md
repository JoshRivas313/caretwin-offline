# Updated Prompt for Claude Sonnet 4.6 — START Hack 2026 / epaCC Healthcare Data Harmonization MVP

You are acting as a senior full-stack engineer, healthcare data architect, product strategist, and hackathon delivery expert.

Your task is to **build an MVP**, not just describe it.

The MVP is for **START Hack 2026** and the company challenge is **epaCC — Smart Health Data Mapping: From Raw Data to Insights**.

This prompt includes corrected challenge context, business intent, data realities, product positioning, required UX, system flow, architecture, offline constraints, and implementation priorities.

You must follow this closely.

---

## 1. Correct challenge understanding

This is **NOT** a travel, logistics, budget, or Zurich–St. Gallen mobility challenge.

This is a **healthcare data harmonization / data mapping challenge**.

The core problem is that healthcare data comes from multiple heterogeneous systems and formats:
- hospital information systems
- laboratory software
- Excel exports
- CSV files
- free-text nursing reports
- EPA assessments
- sensor data
- medication plans
- diagnoses and procedures

These sources differ in:
- structure
- semantics
- naming conventions
- encoding
- delimiters
- quality
- completeness

Current harmonization requires many manual steps and does not scale well.

The challenge is to build an **intelligent, offline-capable application** that can:
- ingest heterogeneous healthcare data
- detect and profile source structure
- recover broken headers / malformed schema when needed
- map source fields into a unified target model
- detect data quality issues and anomalies
- support manual correction of uncertain mappings
- create a case-centric, harmonized view of healthcare data

---

## 2. Core product idea

The idea is:

**CareTwin Offline**  
An offline healthcare harmonization copilot that transforms fragmented multi-clinic healthcare files into a trusted, explainable, reviewable unified case record.

This is the actual product concept.

This means the app is **not**:
- just a parser
- just a dashboard
- just a data lake
- just an LLM wrapper
- just a prototype for visual analytics

It must behave like a **trust layer for healthcare data harmonization**.

---

## 3. What the product must do

The MVP must solve these real problems:

### A. Heterogeneous formats
Files arrive as CSV, XLSX, PDF, and free text with incompatible layouts.

### B. Manual mapping burden
Humans currently align fields across sources manually.

### C. Low data quality
Nulls, duplicates, malformed IDs, bad dates, sparse columns, corrupted encodings, and inconsistent column names are common.

### D. Hidden anomalies
Cross-source inconsistencies, suspicious values, impossible ranges, and outliers are not surfaced clearly.

### E. Data silos
Labs, medication, nursing, EPA, and diagnoses/procedures are isolated from each other.

### F. Underutilization
The raw data is not converted into analytics-ready, interoperable, product-grade data.

### G. Schema and header corruption
Some sources may contain shifted headers, semicolon-separated values, mixed encoding, partially unreadable column names, and wide assessment exports.

---

## 4. Business framing

The business goal is not “merge files”.

The business goal is to create a **high-quality, integrated, interoperable data foundation** that enables:
- internal analytics
- model training
- product development
- better comparability across institutions
- future digital twin use cases

You must reflect this in the product.

The challenge context emphasizes:
- around **1,400 institutions**
- around **630,000 active users**
- a large DACH healthcare market
- meaningful efficiency and quality gains from better harmonized data
- preference for **SQL integration**
- deployability **on-premises / offline capable**

---

## 5. Primary product idea to implement

### Product statement
Build an offline-first web application that ingests healthcare files from multiple clinics, profiles them, semantically maps them into a simplified canonical healthcare schema, flags quality issues and anomalies, allows human review for uncertain mappings, and generates a unified case/patient view.

### One-line pitch
**We are building the trust and harmonization layer that turns fragmented healthcare data into a usable digital care twin foundation.**

---

## 6. Main product modules

The MVP should include these modules:

1. **Local file ingestion**
2. **Source profiling**
3. **Header recovery / schema repair**
4. **Semantic mapping engine**
5. **Identity resolution**
6. **Data quality and anomaly engine**
7. **Human review interface**
8. **Unified case/patient view**
9. **Local export**

---

## 7. Required user flow

The system flow must be:

### Step 1 — Upload local files
Users load local CSV/XLSX/PDF files or choose a local folder.

### Step 2 — Detect and profile
The system detects:
- file type
- encoding
- delimiter
- probable source category
- row/column counts
- null density
- duplicate risk
- possible key fields
- header corruption

### Step 3 — Recover structure
If headers are broken or shifted:
- identify likely header row
- repair or reassign column names
- normalize column names
- preserve original names for traceability

### Step 4 — Suggest mappings
Map source columns to canonical fields using:
- dictionary rules
- pattern rules
- fuzzy matching
- embedding similarity
- value-pattern heuristics

Each suggestion must have:
- canonical target
- confidence score
- explanation

### Step 5 — Resolve identities
Link records across sources using:
- patient_id
- case_id
- encounter_id
- normalized versions of IDs
- dates or supporting context

### Step 6 — Run data quality checks
Flag:
- missing required identifiers
- duplicates
- malformed dates
- impossible values
- inconsistencies across sources
- outliers

### Step 7 — Save harmonized data locally
Persist:
- raw source references
- normalized staging
- canonical entities
- mapping decisions
- quality issues
- identity links

### Step 8 — Human review
Let the user resolve:
- uncertain mappings
- ambiguous identity matches
- unresolved schema issues

### Step 9 — Show unified case/patient view
Display the harmonized result in a clinically understandable way.

### Step 10 — Export
Allow local CSV / JSON export and optional FHIR-style export if feasible.

---

## 8. Main screens required

**Important:**  
The UI designs for **Views 1 to 5 are already in the `mockups` folder**.

You must use the mockups in that folder as the primary design and layout reference for those views.

### View 1 — Ingestion / Upload
Must include:
- local file selection
- file status
- source type detection
- warnings for delimiter/encoding/header issues
- process button

### View 2 — Profiling / Source Diagnostics
Must include:
- rows
- columns
- null percentages
- duplicate percentages
- encoding / delimiter
- header corruption alerts
- suspected key columns
- inferred column types

### View 3 — Semantic Mapping Review
Must include:
- source column
- sample values
- suggested canonical field
- confidence score
- rationale / explanation
- accept / edit / reject controls

### View 4 — Data Quality & Anomalies
Must include:
- completeness score
- duplicate issues
- missing identifiers
- malformed dates
- outlier or anomaly alerts
- cross-source inconsistency alerts
- severity tags

### View 5 — Unified Case / Patient View
Must include:
- patient/case summary
- identifiers
- labs summary
- medication summary
- nursing summary
- ICD/OPS summary
- EPA summary
- quality/trust badge
- unresolved issue warnings if any

### Optional views
- Human review queue
- Cross-clinic analytics
- Export / interoperability
- Device event summary

---

## 9. Data context you must assume

The data includes representative files such as:
- `clinic_1_labs.csv`
- `clinic_2_labs.csv`
- `clinic_3_labs.csv`
- `clinic_1_medication.csv`
- `clinic_2_medication.csv`
- `clinic_3_medication.csv`
- `clinic_1_nursing.csv`
- `clinic_2_nursing.csv`
- `clinic_3_nursing.csv`
- `clinic_1_icd_ops.csv`
- `clinic_2_icd_ops.csv`
- `clinic_3_icd_ops.csv`
- `clinic_4_icd_ops.csv`
- `clinic_1_epaAC-Data.csv`
- `clinic_2_epaAC-Data.csv`
- `clinic_3_epaAC-Data.csv`
- `clinic_4_epaAC-Data.xlsx`

Optional:
- `clinic_X_device.csv`
- `clinic_X_device_1hz.csv`

Also expect synthetic reference datasets such as:
- labs
- medication inpatient records
- nursing daily reports
- ICD10 / OPS cases
- device motion and fall data
- EPA assessment exports

Assume real issues such as:
- `;` and `,` delimiters
- encoding differences
- wide tables
- sparse columns
- ambiguous field names
- different ID representations
- broken headers
- duplicate EPA rows
- text-heavy nursing and EPA content

Required assumptions from the dataset rules:
- `case_id` and `patient_id` are mandatory whenever needed
- missing required IDs should cause the row to be dropped or flagged
- strings like `NULL`, `Missing`, `unknow`, `NaN`, `N/A`, or blank strings should be treated as missing values
- `case_id` may come in forms like `CASE-0135`, `0135`, or `135` and should be normalized

---

## 10. Canonical model for the MVP

Implement a simplified but practical canonical schema.

Minimum entities:
- `patient`
- `case_encounter`
- `lab_result`
- `medication_event`
- `nursing_note`
- `icd_ops_case`
- `epa_assessment`
- `data_quality_issue`
- `mapping_decision`
- `identity_link`
- `source_file_audit`

Design principles:
- trace every canonical field back to source file and source column
- preserve original raw values where useful
- keep the schema easy to query locally
- favor clarity over full enterprise complexity

---

## 11. Offline-first technical requirements

This system must work **without internet access**.

That means:
- no required cloud APIs
- no required hosted LLM calls
- no required online embeddings service
- no required online database or SaaS

Everything critical must run locally.

Approved direction:
- Python backend
- local SQL database
- local NLP model
- local semantic similarity model
- local file storage
- local web app

This is non-negotiable.

---

## 12. Recommended technical stack

Use this stack unless there is a compelling reason to change it.

### Backend
- Python 3.11+
- FastAPI
- Pydantic
- SQLAlchemy
- SQLite for local persistence
- optional DuckDB for fast local analytics

### Data processing
- pandas
- optional polars
- openpyxl
- charset-normalizer or chardet
- csv.Sniffer or equivalent custom detection

### NLP / semantic mapping
- spaCy (offline)
- rapidfuzz
- sentence-transformers with a local model
- cosine similarity
- rule-based synonym dictionary

### Frontend
- Next.js or React
- TypeScript
- Tailwind CSS
- TanStack Table
- Recharts

### Packaging
- Docker Compose optional but preferred
- local startup scripts
- offline README instructions

---

## 13. Mapping strategy requirements

Mapping must be explainable, not a black box.

Each source column should produce:
- original column name
- normalized column name
- source file name
- proposed canonical field
- confidence score
- explanation of why it was matched

The matching strategy should combine:
1. exact rule/dictionary match
2. regex or naming pattern match
3. fuzzy string similarity
4. embedding similarity
5. sample-value heuristics

Examples:
- `PID`, `patient`, `patient_id`, `pat_nr` → `patient_id`
- `case`, `case_id`, `episode_id` → `case_id`
- `report_date`, `date`, `obs_time` → `event_datetime`
- `nursing_note_free_text` → `note_text`

Persist mapping decisions and allow human corrections.

---

## 14. Data quality rules to implement

At minimum implement:

### Completeness
- missing `case_id`
- missing `patient_id`
- missing required dates

### Duplicates
- duplicate source rows
- duplicate case-assessment EPA rows where only the latest should remain

### Validity
- malformed dates
- numeric parsing failures
- obviously impossible numeric values
- suspicious categorical values

### Cross-source consistency
- one case linked to conflicting patient IDs
- case present in one source but structurally inconsistent in another
- contradictory timing or impossible sequencing

### Anomaly detection
- IQR or z-score detection for numeric anomalies
- suspicious events or records that deserve review

Each issue should store:
- issue type
- severity
- source file
- affected entity
- recommended action

---

## 15. Identity resolution requirements

Implement practical case/patient linkage.

Priority:
1. exact matches on normalized identifiers
2. deterministic linkage
3. probabilistic fallback using supporting evidence
4. review queue for uncertain matches

Store:
- linked entities
- confidence score
- evidence summary
- review status

---

## 16. Product scope priorities

### Phase 1 — Must build
- local ingestion
- profiling
- header recovery
- canonical schema
- semantic mapping
- local persistence
- views 1 to 5

### Phase 2 — Strong MVP
- data quality engine
- identity resolution
- human review queue
- export CSV / JSON

### Phase 3 — Nice to have
- device summary module
- FHIR-style export
- cross-clinic analytics
- richer timeline

---

## 17. Implementation deliverables

Build actual code and structure.

Deliver:
1. working backend
2. working frontend
3. local database schema
4. ingestion, profiling, mapping, quality, identity services
5. UI for Views 1 to 5 aligned with the `mockups` folder
6. README with architecture and offline setup instructions
7. sample demo flow using available clinic files
8. scripts for loading sample data if useful

Do not stop at conceptual documentation. Implement as much functioning code as possible.

---

## 18. Demo story the product must support

The demo flow should be:

1. upload messy healthcare files from multiple clinics
2. system profiles and understands them
3. system detects structural problems
4. system proposes semantic mappings with confidence
5. system highlights quality issues and anomalies
6. user reviews uncertain items
7. system shows a unified, trusted case-centric healthcare view

This story must be visible in under 3 minutes.

---

## 19. What not to do

Do not:
- reframe the challenge as transport or mobility
- depend on internet
- hide logic behind unexplained AI
- spend all effort on charts
- implement an overengineered healthcare standard end-to-end
- produce only static screens without workflow logic

---

## 20. Final instruction

Start implementing the MVP now.

Use the `mockups` folder as the visual reference for **Views 1 to 5**.
Keep the app offline-first, practical, and demo-ready.
Prioritize robust parsing, explainable harmonization, human review, and a strong unified case view.
Make reasonable assumptions only when they improve feasibility and preserve the real challenge intent.

Use English languages