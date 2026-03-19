import requests, json

def extract_nursing_entities(note_text: str):
    # POST localhost:11434/api/generate llama3:8b
    prompt = """Extrae de nota enfermería: 
    - symptoms: [...]
    - actions: [...]
    - fall_risk: bool
    - anomaly: str
    Texto: """ + note_text
    try:
        resp = requests.post('http://localhost:11434/api/generate', json={'model':'llama3','prompt':prompt}, timeout=5)
        return json.loads(resp.json()['response'])
    except:
        return {'symptoms':[], 'fall_risk':False, 'anomaly':'NLP fallback: no Ollama'}
