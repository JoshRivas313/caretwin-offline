import requests
import json
import re

MEDICAL_DICT = {
    'de': {
        'Natrium': 'coSodium_mmol_L', 
        'Kalium': 'coPotassium_mmol_L',
        'Kreatinin': 'coCreatinine_mg_dL', 
        'Glukose': 'coGlucose_mg_dL',
        'Dekubitus': 'fall_risk',
        'Sturzgefahr': 'fall_risk',
        'Fieber': 'fever',
        'Schmerz': 'pain'
    },
    'en': {
        'Sodium': 'coSodium_mmol_L', 
        'Potassium': 'coPotassium_mmol_L',
        'Creatinine': 'coCreatinine_mg_dL',
        'Glucose': 'coGlucose_mg_dL',
        'Fall risk': 'fall_risk',
        'Fever': 'fever',
        'Pain': 'pain'
    }
}

def detect_lang(text: str) -> str:
    # Simple heuristic: presence of specific German characters or words
    german_chars = sum(1 for c in text.lower() if c in 'äöüß')
    if german_chars > 0 or any(w in text.lower() for w in ['der', 'die', 'das', 'und', 'ist', 'patient', 'pflege']):
        return 'de'
    return 'en'

def multilingual_extract(note_text: str):
    detected_lang = detect_lang(note_text)
    
    prompt = f"""Medizinische Extraktion {detected_lang}:
Ver/Extract symptoms/actions/anomalies/fall_risk from the following clinical note:
{note_text}

Output strictly in JSON format with these keys: 
{{"symptoms": ["list of symptoms in original language"], "med_terms": ["list of clinical measurements/terms like Natrium"], "fall_risk": boolean_value}}
"""
    
    try:
        resp = requests.post('http://localhost:11434/api/generate',
                            json={'model':'llama3', 'prompt':prompt, 'stream': False},
                            timeout=60)
        resp.raise_for_status()
        raw_json = resp.json().get('response', '{}')
        
        # Extracción segura de JSON desde la respuesta del LLM
        match = re.search(r'\{.*\}', raw_json, re.DOTALL)
        if match:
            result = json.loads(match.group(0))
        else:
            result = {"symptoms": [], "med_terms": [], "fall_risk": False}
    except Exception as e:
        print(f"Ollama Extraction Error: {e}")
        result = {"symptoms": [], "med_terms": [], "fall_risk": False}
        
    # Map DE/EN -> EN schema (epaSOLUTIONS)
    med_terms = result.get('med_terms', [])
    mapped_fields = []
    
    dict_lang = MEDICAL_DICT.get(detected_lang, MEDICAL_DICT['en'])
    
    for term in med_terms:
        # Match using case-insensitive dictionary lookup
        mapped = False
        for k, v in dict_lang.items():
            if k.lower() in term.lower():
                mapped_fields.append(v)
                mapped = True
                break
        if not mapped:
            mapped_fields.append(term)
            
    result['detected_lang'] = detected_lang
    result['mapped_fields'] = mapped_fields
    return result
