import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))

from sqlalchemy import text
from app.database import SessionLocal, init_db
from app.staging_models import StagingLabsData

def inject_duplicates():
    # Aseguramos que las tablas existan
    init_db()
    
    db = SessionLocal()
    try:
        # 1. Limpiar la tabla de pruebas anterior para no acumular repeticiones
        db.query(StagingLabsData).delete()
        
        # 2. Crear datos de un mismo laboratorio, insertarlo multiples veces
        # Simulando un error de doble envio de HL7 del sistema externo.
        for i in range(3):
            lab_record = StagingLabsData(
                coId=i+1,
                coCaseId=9999,
                coSpecimen_datetime="2026-03-20T10:00:00Z",
                coSodium_mmol_L="140",
                coPotassium_mmol_L="4.2",
                coCreatinine_mg_dL="0.9",
                coGlucose_mg_dL="95"
            )
            db.add(lab_record)
        
        db.commit()
        print("✓ Elementos duplicados (3 registros identicos para CaseId 9999) guardados exitosamente en tbImportLabsData.")

        # 3. Crear una VISTA (View) en SQLite para visualizar los duplicados facilmente (agrupados)
        db.execute(text("DROP VIEW IF EXISTS vw_unresolved_duplicates"))
        db.execute(text("""
            CREATE VIEW vw_unresolved_duplicates AS
            SELECT 
                coCaseId, coSpecimen_datetime, coSodium_mmol_L, 
                COUNT(*) as repeticiones
            FROM tbImportLabsData
            GROUP BY coCaseId, coSpecimen_datetime, coSodium_mmol_L
            HAVING COUNT(*) > 1
        """))
        db.commit()
        print("✓ Vista SQL 'vw_unresolved_duplicates' creada exitosamente.")
        
    finally:
        db.close()

if __name__ == "__main__":
    inject_duplicates()
