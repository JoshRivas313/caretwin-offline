"""
CareTwin Autonomous Data Agent
Watches a directory for new files and automatically ingests, maps, and quality-checks them.
This fulfills the "autonomous data agents" requirement from the case framework.
"""
import os
import time
import shutil
import uuid
import threading
import logging

from app.database import SessionLocal, init_db
from app.config import UPLOAD_DIR
from app.services.ingestion_service import ingest_file, save_file_record
from app.services.mapping_service import run_mapping_for_file
from app.services.quality_service import run_quality_checks
from app.services.identity_service import build_canonical_cases

logger = logging.getLogger("data_agent")

WATCH_DIR = os.path.join(UPLOAD_DIR, "watch")
SUPPORTED_EXTENSIONS = {".csv", ".xlsx", ".xls", ".txt", ".pdf", ".docx"}
POLL_INTERVAL = 5  # seconds


class AutonomousDataAgent:
    """
    A background agent that autonomously monitors a folder for incoming
    healthcare data files. When a new file is detected, it automatically:
    1. Ingests and profiles the file
    2. Runs AI-driven column mapping
    3. Executes quality checks
    4. Rebuilds canonical patient cases
    
    No human intervention required — fully autonomous pipeline.
    """

    def __init__(self):
        self._running = False
        self._thread = None
        self._processed_files: set[str] = set()
        self.stats = {"files_processed": 0, "last_file": None, "errors": 0}

    def start(self):
        if self._running:
            return
        os.makedirs(WATCH_DIR, exist_ok=True)
        self._running = True
        self._thread = threading.Thread(target=self._watch_loop, daemon=True)
        self._thread.start()
        logger.info(f"Autonomous Data Agent started — watching {WATCH_DIR}")

    def stop(self):
        self._running = False
        logger.info("Autonomous Data Agent stopped.")

    def _watch_loop(self):
        while self._running:
            try:
                self._scan_and_process()
            except Exception as e:
                logger.error(f"Agent loop error: {e}")
                self.stats["errors"] += 1
            time.sleep(POLL_INTERVAL)

    def _scan_and_process(self):
        if not os.path.isdir(WATCH_DIR):
            return

        for filename in os.listdir(WATCH_DIR):
            filepath = os.path.join(WATCH_DIR, filename)

            # Skip directories, already processed, or unsupported
            if not os.path.isfile(filepath):
                continue
            if filepath in self._processed_files:
                continue
            ext = os.path.splitext(filename)[1].lower()
            if ext not in SUPPORTED_EXTENSIONS:
                continue

            logger.info(f"Agent detected new file: {filename}")
            self._process_file(filepath, filename)

    def _process_file(self, source_path: str, original_filename: str):
        db = SessionLocal()
        try:
            # 1. Copy to uploads
            ext = os.path.splitext(original_filename)[1].lower()
            dest_name = f"{uuid.uuid4().hex}{ext}"
            dest_path = os.path.join(UPLOAD_DIR, dest_name)
            shutil.copy2(source_path, dest_path)

            # 2. Ingest & profile
            profile = ingest_file(dest_path, original_filename)
            record = save_file_record(db, dest_path, original_filename, profile)
            logger.info(f"  Ingested: {profile['row_count']} rows [{profile['inferred_category']}]")

            # 3. AI Mapping
            mappings = run_mapping_for_file(db, record.id)
            logger.info(f"  Mapped: {len(mappings)} columns")

            # 4. Quality checks
            issues = run_quality_checks(db, record.id)
            logger.info(f"  Quality: {len(issues)} issues found")

            # 5. Rebuild cases
            result = build_canonical_cases(db)
            logger.info(f"  Cases: {result['total']} canonical cases")

            # Mark processed
            self._processed_files.add(source_path)
            self.stats["files_processed"] += 1
            self.stats["last_file"] = original_filename

        except Exception as e:
            logger.error(f"  Agent failed on {original_filename}: {e}")
            self.stats["errors"] += 1
        finally:
            db.close()


# Singleton instance
agent = AutonomousDataAgent()
