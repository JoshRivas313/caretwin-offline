# Cómo funciona

[Volver al README](../README.md)

## 1. Leer el archivo

Acepta CSV, TXT, Excel, PDF y Word. Detecta la codificación, el separador, el idioma y el tipo de datos: laboratorio, medicación, diagnósticos y otros.

## 2. Reconocer las columnas

Prueba cuatro métodos y se queda con el de mayor confianza:

| Método | Ejemplo | Confianza |
|---|---|---|
| Diccionario | `geschlecht` → `sex` | 100 % |
| Patrón en el nombre | `patient_nr_2` → `patient_id` | 85 % |
| Parecido | un nombre con una errata | Hasta 90 % |
| Valores | `E11.9` parece un diagnóstico | 80 a 85 % |

Si ninguno sirve, la columna queda para revisión manual. Se añaden nombres nuevos en [`config.py`](../backend/app/config.py).

## 3. Buscar errores

| Aviso | Cuándo aparece |
|---|---|
| `missing_id` | Falta el número de caso o paciente |
| `duplicate_rows` | Hay filas repetidas |
| `malformed_date` | Una fecha no se entiende |
| `outlier` | Un número está muy lejos de los demás |
| `high_null_density` | Más de la mitad de la columna está vacía |
| `inconsistent_id_format` | Se mezclan formatos, como `CASE-001` y `001` |

## 4. Unir los casos

De cada número quita el prefijo, los símbolos y los ceros de la izquierda:

```text
CASE-19      → 19
CASE-000019  → 19
```

Si el resultado es igual, es el mismo caso. Se guardan los nombres originales para poder comprobarlo.

Las notas de enfermería, hasta tres por caso, se envían a Llama 3 en tu equipo para extraer síntomas y riesgo de caída.

## Las piezas

| Archivo | Qué hace |
|---|---|
| [`ingestion_service.py`](../backend/app/services/ingestion_service.py) | Lee los archivos |
| [`mapping_service.py`](../backend/app/services/mapping_service.py) | Reconoce las columnas |
| [`quality_service.py`](../backend/app/services/quality_service.py) | Busca errores |
| [`identity_service.py`](../backend/app/services/identity_service.py) | Une los casos |
| [`multilingual_nlp.py`](../backend/app/services/multilingual_nlp.py) | Lee las notas con Llama 3 |
| [`data_agent.py`](../backend/app/services/data_agent.py) | Vigila la carpeta `watch` |
| [`frontend/src/app`](../frontend/src/app) | Las pantallas |
