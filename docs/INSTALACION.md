# Instalación

[Volver al README](../README.md)

## En Windows, con un comando

```powershell
.\start.ps1
```

Si PowerShell bloquea el archivo:

```powershell
powershell -ExecutionPolicy Bypass -File .\start.ps1
```

## Paso a paso

**La API**, en una terminal:

```bash
cd backend
python -m venv venv
venv\Scripts\activate            # en Linux o Mac: source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

**La pantalla**, en otra:

```bash
cd frontend
npm install
npm run dev
```

| Qué | Dirección |
|---|---|
| Pantalla | http://localhost:3000 |
| API, para probarla | http://localhost:8000/docs |

## Notas de enfermería con IA (opcional)

Instala [Ollama](https://ollama.com/) y descarga el modelo:

```bash
ollama pull llama3
```

Sin Ollama, lo demás funciona igual; las notas quedan sin síntomas extraídos.

## Procesar una carpeta sin tocar nada

Con la API encendida, copia un archivo en `backend/uploads/watch`. Cada 5 segundos busca archivos nuevos y los procesa solos. Si reinicias la API, vuelve a procesar los que sigan ahí.

## Empezar de cero

Detén la API y borra `backend/caretwin.db`.

## Docker

Hay un `docker-compose.yml`, pero busca datos del reto que no están en el repositorio. Usa la instalación de arriba.

## Si algo falla

| Qué ves | Qué hacer |
|---|---|
| La pantalla abre, pero no hay datos | Comprueba que la API responde en http://localhost:8000/health |
| Error al instalar `pyodbc` en Linux o Mac | Instala `unixodbc` con el gestor de paquetes de tu sistema |
| El Excel aparece como una sola columna | Los datos vienen separados por comas dentro de una celda. Guárdalo como CSV |
| Un archivo sale como «unknown» | Sus columnas no tienen nombres reconocibles. Corrígelas en **AI Mapping** |
