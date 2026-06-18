# Estadistica aplicada para analitica de datos y big data

Repositorio base para publicar una pagina de curso en GitHub Pages. Incluye teoria por modulos, widgets interactivos, formulas de Excel y ejemplos paralelos en Python.

## Estructura

- `index.html`: tablero principal del curso.
- `modulo-1-descriptiva.html`: estadistica descriptiva.
- `modulo-2-probabilidad.html`: probabilidad, distribuciones y Bayes.
- `modulo-3-inferencia.html`: muestreo, intervalos y pruebas.
- `modulo-4-modelos.html`: regresion lineal, diagnostico y regresion logistica.
- `assets/`: estilos y JavaScript de widgets.
- `excel/`: plantilla editable en Excel.
- `python/`: scripts de apoyo por modulo.

## Publicar en GitHub Pages

1. Crear un repositorio nuevo en GitHub, por ejemplo `estadistica-aplicada-pages`.
2. Subir esta carpeta completa al repositorio.
3. En GitHub abrir `Settings > Pages`.
4. En `Build and deployment`, seleccionar:
   - Source: `Deploy from a branch`
   - Branch: `main`
   - Folder: `/root`
5. Guardar. GitHub mostrara la URL publica del sitio.

## Ejecutar ejemplos Python

Crear un entorno e instalar dependencias:

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

En Windows PowerShell:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Luego ejecutar:

```bash
python python/01_descriptiva.py
python python/02_probabilidad.py
python python/03_inferencia.py
python python/04_modelos.py
```

## Sugerencia de uso en clase

Cada modulo puede trabajarse con el mismo flujo: concepto, formula, widget, Excel y Python. El objetivo es que el estudiante compare el calculo manual, la hoja de calculo y el codigo reproducible.

