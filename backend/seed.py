#!/usr/bin/env python3
"""
CareTwin Demo Data Seeder
Populates the SQLite database with challenge CSV files so the app
is fully functional immediately after startup.

Usage (from backend/ directory):
    python seed.py
    python seed.py --data-dir ../epaCC-START-Hack-2026
    python seed.py --force     # re-seed even if data already exists
"""
import os
import sys
import uuid
import shutil
import argparse

# Ensure app modules are importable when run directly
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database import init_db, SessionLocal, SourceFile
from app.services.ingestion_service import ingest_file, save_file_record
from app.services.mapping_service import run_mapping_for_file
from app.services.quality_service import run_quality_checks
from app.services.identity_service import build_canonical_cases
from app.config import UPLOAD_DIR

# ─── Curated file set: one per category, using "with errors" data for demo ──
# Keys are (relative subfolder, filename). When not found in subfolder, the
# seeder falls back to searching the entire data directory recursively.
DEMO_FILES = [
    ("Endtestdaten_mit_Fehlern_ einheitliche ID", "synth_labs.csv"),
    ("Endtestdaten_mit_Fehlern_ einheitliche ID", "synth_medication_raw_inpatient.csv"),
    ("Endtestdaten_mit_Fehlern_ einheitliche ID", "synth_nursing_daily_reports.csv"),
    ("Endtestdaten_mit_Fehlern_ einheitliche ID", "synth_cases_icd10_ops.csv"),
    ("Endtestdaten_mit_Fehlern_ einheitliche ID", "synth_device_motion_fall.csv"),
    ("Endtestdaten_mit_Fehlern_ einheitliche ID", "epaAC-Data-3.csv"),
]


def find_file(data_dir: str, subdir: str, filename: str) -> str | None:
    """Try exact path first, then recursive search."""
    exact = os.path.join(data_dir, subdir, filename)
    if os.path.exists(exact):
        return exact
    for root, _, files in os.walk(data_dir):
        if filename in files:
            return os.path.join(root, filename)
    return None


def clear_db(db) -> None:
    from app.database import CanonicalCase, CanonicalPatient, DataQualityIssue, MappingDecision
    db.query(CanonicalCase).delete()
    db.query(CanonicalPatient).delete()
    db.query(DataQualityIssue).delete()
    db.query(MappingDecision).delete()
    db.query(SourceFile).delete()
    db.commit()
    print("  Cleared existing data.")


def seed(data_dir: str, force: bool = False) -> None:
    init_db()
    db = SessionLocal()

    try:
        existing = db.query(SourceFile).count()
        if existing > 0 and not force:
            print(f"✓ Database already seeded ({existing} files). Use --force to reseed.")
            return

        if force and existing > 0:
            clear_db(db)

        os.makedirs(UPLOAD_DIR, exist_ok=True)
        seeded = 0

        for subdir, filename in DEMO_FILES:
            src = find_file(data_dir, subdir, filename)
            if not src:
                print(f"  ⚠  {filename} not found — skipped")
                continue

            ext = filename.rsplit(".", 1)[-1]
            dest_name = f"{uuid.uuid4().hex}.{ext}"
            dest_path = os.path.join(UPLOAD_DIR, dest_name)

            try:
                print(f"  → {filename:<45}", end="", flush=True)
                shutil.copy2(src, dest_path)
                profile = ingest_file(dest_path, filename)
                record = save_file_record(db, dest_path, filename, profile)
                run_mapping_for_file(db, record.id)
                run_quality_checks(db, record.id)
                print(f"✓  {profile['row_count']:>6} rows  [{profile['inferred_category']}]")
                seeded += 1
            except Exception as exc:
                print(f"✗  {exc}")
                if os.path.exists(dest_path):
                    os.remove(dest_path)

        if seeded > 0:
            print(f"\n  → Building canonical patient cases ...", end="", flush=True)
            result = build_canonical_cases(db)
            print(f"  ✓  {result['total']} cases built")

        final_count = db.query(SourceFile).count()
        print(f"\n✅  Seeding complete — {final_count} source files loaded.\n")

    finally:
        db.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="CareTwin Demo Data Seeder")
    parser.add_argument(
        "--data-dir",
        default=os.path.join(
            os.path.dirname(os.path.abspath(__file__)), "..", "epaCC-START-Hack-2026"
        ),
        help="Path to the challenge data root directory (default: ../epaCC-START-Hack-2026)",
    )
    parser.add_argument(
        "--force", action="store_true", help="Wipe and re-seed even if data already exists"
    )
    args = parser.parse_args()

    if not os.path.isdir(args.data_dir):
        print(f"✗  Data directory not found: {args.data_dir}")
        print("   Run from backend/ and make sure epaCC-START-Hack-2026 is present,")
        print("   or pass --data-dir <path> explicitly.")
        sys.exit(1)

    print("┌─────────────────────────────────────────────┐")
    print("│  CareTwin  ·  Demo Data Seeder               │")
    print("└─────────────────────────────────────────────┘")
    print(f"  Data source : {args.data_dir}")
    print(f"  Upload dir  : {UPLOAD_DIR}")
    print()
    seed(args.data_dir, args.force)
