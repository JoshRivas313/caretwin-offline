#!/bin/sh
set -e

echo ""
echo "┌─────────────────────────────────────────────┐"
echo "│  CareTwin  ·  Backend Entrypoint             │"
echo "└─────────────────────────────────────────────┘"
echo ""
echo "  DATA_DIR   : ${DATA_DIR:-/data/challenge}"
echo "  UPLOAD_DIR : ${UPLOAD_DIR:-/data/uploads}"
echo "  DATABASE   : ${DATABASE_URL:-sqlite:///./caretwin.db}"
echo ""

echo "==> Seeding demo data (skips if already loaded)..."
python seed.py --data-dir "${DATA_DIR:-/data/challenge}"

echo "==> Starting FastAPI server on port 8000..."
exec uvicorn app.main:app --host 0.0.0.0 --port 8000
