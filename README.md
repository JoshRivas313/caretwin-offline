# CareTwin Offline

### ¿Y si cada clínica escribe tus datos de una forma distinta?

![Python](https://img.shields.io/badge/Python-3.11%2B-blue) ![FastAPI](https://img.shields.io/badge/API-FastAPI-009688) ![Next.js](https://img.shields.io/badge/Web-Next.js-black) ![Sin internet](https://img.shields.io/badge/funciona-sin%20internet-success) ![START Hack 2026](https://img.shields.io/badge/START%20Hack-2026-orange)

CareTwin lee archivos médicos de distintas clínicas, entiende qué significa cada columna, avisa de los errores y reconoce cuándo dos registros son del mismo caso. Todo ocurre en tu equipo: los datos no salen a internet.

Lo creamos en **36 horas** en **START Hack 2026**, en St. Gallen (Suiza), para el reto de **epaCC**.

[Un ejemplo](#un-ejemplo) · [Pruébalo](#pruébalo) · [Equipo](#equipo) · [Para desarrolladores](#para-desarrolladores)

## Un ejemplo

El mismo caso aparece en dos archivos, escrito de forma distinta:

| Archivo | Cómo lo llama |
|---|---|
| Análisis de laboratorio | `CASE-19` |
| Diagnósticos | `CASE-000019` |
| **CareTwin** | **Caso 19**, con sus dos nombres originales |

Hace lo mismo con las columnas: `geschlecht`, `gender` y `sex` significan sexo.

![Cada columna original, con su significado y la confianza](docs/capturas/columnas.png)

**¿Y si se equivoca?** Cada propuesta muestra su nivel de confianza y el motivo. Una persona la acepta, la corrige o la rechaza.

![Pantalla de inicio, con los archivos y los avisos](docs/capturas/inicio.png)

## Pruébalo

Necesitas [Python 3.11 o superior](https://www.python.org/downloads/) y [Node.js](https://nodejs.org/) 20 o superior.

**1.** Descarga el proyecto:

```bash
git clone https://github.com/JoshRivas313/caretwin-offline.git
cd caretwin-offline
```

**2.** Arráncalo desde PowerShell:

```powershell
.\start.ps1
```

**3.** Abre **http://localhost:3000**. La primera vez tarda unos minutos.

**4.** Sube los archivos `clinic_1_labs.csv`, `clinic_4_labs.csv` y `clinic_4_icd_ops.csv` de la carpeta `uploads`, procésalos y pulsa **Rebuild Cases** en **Unified Cases**.

¿No usas Windows o algo falla? Mira la [instalación](docs/INSTALACION.md).

> **In English:** built in 36 hours at START Hack 2026 for the epaCC challenge. It ingests heterogeneous healthcare files, maps their columns to a common schema with explainable confidence scores, flags data quality issues and links records that belong to the same case. It runs fully offline.

## Equipo

**Matthew Zegarra**, **Daniel Ibañez**, **Shay Guzmán** y **[José Hurtado](https://github.com/JoshRivas313)**, de LEAD UTP (Perú).

El repositorio original es [matthewzegarra/START-HACK-LEAD](https://github.com/matthewzegarra/START-HACK-LEAD). Esta copia conserva todos sus commits y añade esta documentación.

---

# Para desarrolladores

[Cómo funciona](#cómo-funciona) · [Tecnologías](#tecnologías) · [Decisiones](#decisiones) · [Documentación](#documentación) · [Límites](#límites)

## Cómo funciona

```mermaid
flowchart LR
    A[CSV, Excel, PDF o Word] --> B[Leer y detectar formato]
    B --> C[Reconocer columnas]
    C --> D[Buscar errores]
    D --> E[Unir por caso]
    C -->|revisión| P[Persona]
    P --> C
    E --> F[Pantalla y exportación]
```

## Tecnologías

| Pieza | Tecnología | Para qué |
|---|---|---|
| API | Python, FastAPI | Procesar los archivos |
| Datos | SQLite | Guardar todo en un archivo local |
| Reconocer columnas | Diccionario, patrones y RapidFuzz | Relacionar nombres distintos |
| Notas de enfermería | Ollama con Llama 3, opcional | Extraer síntomas y riesgo de caída |
| Pantalla | Next.js, React, Tailwind | Revisar y corregir |

## Decisiones

- **Sin internet, porque son datos de salud.** La IA, si se usa, también corre en el equipo.
- **Reglas que se pueden explicar.** Las columnas se reconocen con cuatro métodos sencillos, no con un modelo de IA. Cada propuesta dice cuál se usó.
- **La persona decide.** Nada se da por definitivo sin poder corregirlo.
- **SQLite.** No hay que instalar una base de datos en cada clínica.

## Documentación

| Si quieres saber… | Abre |
|---|---|
| Cómo instalarlo y resolver problemas | [Instalación](docs/INSTALACION.md) |
| Cómo reconoce columnas, errores y casos | [Cómo funciona](docs/COMO_FUNCIONA.md) |
| Qué recibe y devuelve cada dirección | [Modelado de la API](docs/MODELADO_API.md) |

## Límites

Es un prototipo de hackathon. **No lo uses con pacientes reales.**

- Une los registros por su número de caso, pero todavía no junta sus análisis o medicación en la ficha.
- Al comparar números quita prefijos y ceros: dos casos distintos podrían coincidir.
- Las anomalías de `/api/anomalies` son ejemplos fijos.
- Los ahorros de **Business Impact** son proyecciones con supuestos del reto, no resultados medidos.
- No tiene usuarios ni contraseñas, ni pruebas automáticas.
