import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))

from app.services.multilingual_nlp import multilingual_extract

def run_test():
    german_note = "Der Patient hat einen hohen Natriumwert und berichtet über Schmerzen. Es besteht eine Sturzgefahr."
    
    print("Iniciando prueba de extracción NLP DACH...")
    print(f"Texto original: {german_note}\n")
    
    result = multilingual_extract(german_note)
    
    print("=== Resultado de LLM ===")
    print(f"Idioma detectado: {result.get('detected_lang')}")
    print(f"Términos Médicos Extraídos: {result.get('med_terms_original')}")
    print(f"Campos Mapeados a epaSOLUTIONS (Inglés): {result.get('mapped_fields')}")
    print(f"Riesgo de Caída Detectado: {result.get('fall_risk')}")
    print(f"Síntomas: {result.get('symptoms')}")

if __name__ == "__main__":
    run_test()
