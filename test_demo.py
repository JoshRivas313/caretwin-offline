import requests
import os

print("1. Limpieza EPA...")
os.system(f"{os.sys.executable} backend/scripts/clean_epa.py")

print("2. Anomalías...")
try:
    print(requests.get('http://localhost:8000/api/anomalies').json())
except Exception as e:
    print(f"Error fetching anomalies (is backend running?): {e}")

print("3. ROI €1.6B...")
try:
    print(requests.get('http://localhost:8000/api/roi').json())
except Exception as e:
    print(f"Error fetching ROI: {e}")

print("✅ ¡DEMO LISTA PARA JUECES!")
