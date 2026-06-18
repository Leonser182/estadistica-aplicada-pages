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

Importante: el archivo `index.html` debe quedar en la raiz del repositorio que GitHub Pages publica. No subas esta carpeta como una subcarpeta dentro de otro repositorio si Pages esta configurado con `Branch: main` y `Folder: /root`, porque eso suele producir error 404.

1. Crear un repositorio nuevo en GitHub, por ejemplo `estadistica-aplicada-pages`.
2. Abrir una terminal dentro de esta carpeta, donde estan `index.html`, `README.md`, `assets/`, `excel/` y `python/`.
3. Conectar el remoto y subir:

```bash
git remote add origin https://github.com/USUARIO/estadistica-aplicada-pages.git
git push -u origin main
```

Si ya existe `origin`, usar:

```bash
git remote set-url origin https://github.com/USUARIO/estadistica-aplicada-pages.git
git push -u origin main
```

4. En GitHub abrir `Settings > Pages`.
5. En `Build and deployment`, seleccionar:
   - Source: `Deploy from a branch`
   - Branch: `main`
   - Folder: `/root`
6. Guardar. GitHub mostrara la URL publica del sitio.

Para un repositorio normal de proyecto, la URL suele ser:

```text
https://USUARIO.github.io/estadistica-aplicada-pages/
```

No sera `https://USUARIO.github.io/` a menos que el repositorio se llame exactamente `USUARIO.github.io`.

### Si aparece error 404

- Verificar que en GitHub el repositorio tenga `index.html` en la raiz, no dentro de otra carpeta.
- Verificar que Pages este apuntando a `main` y `/root`.
- Verificar que el ultimo commit ya se haya desplegado en `Settings > Pages`.
- Esperar uno o dos minutos despues de activar Pages.
- Usar la URL completa del repositorio: `https://USUARIO.github.io/NOMBRE-DEL-REPO/`.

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
