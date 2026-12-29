# Modelado de la API

[Volver al README](../README.md)

[Archivos](#archivos) · [Columnas](#columnas) · [Errores en los datos](#errores-en-los-datos) · [Casos](#casos) · [Otras](#otras)

La dirección base es `http://localhost:8000`. Puedes probarla en http://localhost:8000/docs.

## Archivos

### Subir

`POST /ingestion/upload`

**Entrada:** un formulario con el campo `file`.

```bash
curl -F "file=@uploads/clinic_1_labs.csv" http://localhost:8000/ingestion/upload
```

**Salida** (resumida):

```json
{
  "id": 1,
  "original_filename": "clinic_1_labs.csv",
  "file_type": "csv",
  "encoding": "utf-8",
  "delimiter": ",",
  "row_count": 2,
  "col_count": 65,
  "inferred_category": "labs",
  "detected_language": "de",
  "status": "profiled"
}
```

### Procesar

`POST /ingestion/{file_id}/process`

**Entrada:** ninguna.

**Salida**

```json
{ "file_id": 1, "mappings_generated": 65, "issues_found": 11, "status": "processed" }
```

| Dirección | Para qué |
|---|---|
| `GET /ingestion/files` | Ver los archivos |
| `GET /ingestion/files/{file_id}` | Ver uno |
| `DELETE /ingestion/files/{file_id}` | Eliminarlo |

## Columnas

### Ver las propuestas

`GET /mapping/{file_id}/decisions`

**Salida**

```json
[
  {
    "id": 1,
    "source_file_id": 1,
    "source_column": "case_id",
    "canonical_field": "case_id",
    "confidence": 1.0,
    "match_method": "exact_dictionary",
    "explanation": "Column 'case_id' mapped to 'case_id' via exact_dictionary (confidence: high 100%). Sample values: [CASE-0198, CASE-0255].",
    "status": "suggested",
    "human_override": null
  }
]
```

### Aceptar, corregir o rechazar

`PATCH /mapping/decisions/{mapping_id}`

**Entrada**

```json
{ "mapping_id": 1, "action": "edit", "override_field": "patient_id" }
```

`action` puede ser `accept`, `edit` o `reject`. `override_field` solo hace falta con `edit`.

**Salida**

```json
{ "id": 1, "status": "edited", "canonical_field": "patient_id" }
```

| Dirección | Para qué |
|---|---|
| `POST /mapping/{file_id}/run` | Volver a reconocer las columnas |
| `GET /mapping/canonical-fields` | Significados posibles |
| `GET /mapping/stats` | Resumen |

## Errores en los datos

`GET /quality/issues/all`

**Salida**

```json
[
  {
    "id": 11,
    "source_file_id": 1,
    "issue_type": "high_null_density",
    "severity": "critical",
    "affected_column": "lactate_flag",
    "affected_rows": 2,
    "description": "Column 'lactate_flag' is 100.0% empty.",
    "recommended_action": "Investigate if column is required or sparsely populated by design.",
    "status": "open"
  }
]
```

| Dirección | Para qué |
|---|---|
| `GET /quality/{file_id}/issues` | Avisos de un archivo |
| `POST /quality/{file_id}/run` | Volver a revisarlo |
| `PATCH /quality/issues/{issue_id}/resolve` | Marcar un aviso como resuelto |
| `GET /quality/stats` | Resumen |

## Casos

### Unir los registros

`POST /cases/build`

**Entrada:** ninguna.

**Salida**

```json
{ "created": 2, "updated": 0, "total": 2 }
```

### Ver los casos

`GET /cases/?skip=0&limit=50`

**Salida**

```json
[
  {
    "id": 1,
    "case_id": "19",
    "patient_id": "19",
    "trust_score": 1.0,
    "source_ids": ["CASE-19", "CASE-000019"],
    "quality_issues": 16
  }
]
```

| Dirección | Para qué |
|---|---|
| `GET /cases/{case_id}` | Un caso. `labs`, `medications` y otros campos llegan como `null` |
| `GET /cases/action/export` | Descargar todos en CSV |
| `GET /cases/dashboard/stats` | Cifras de la pantalla de inicio |

## Otras

| Dirección | Para qué |
|---|---|
| `GET /health` | Saber si la API está encendida |
| `GET /agent/status` | Estado de la carpeta vigilada |
| `GET /api/roi/` | Ahorro estimado, con supuestos del reto |
| `GET /api/anomalies/` | Dos ejemplos fijos |

Si algo no existe, responde `404` con el motivo en `detail`:

```json
{ "detail": "Case '999' not found" }
```
