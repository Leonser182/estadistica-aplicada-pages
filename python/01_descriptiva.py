"""Modulo I: estadistica descriptiva.

Ejecuta:
    python python/01_descriptiva.py
"""

import numpy as np
import pandas as pd
import matplotlib.pyplot as plt


datos = pd.Series([62, 68, 71, 74, 75, 77, 78, 81, 83, 84, 86, 91, 94, 99], name="puntaje")

resumen = {
    "n": datos.count(),
    "media": datos.mean(),
    "mediana": datos.median(),
    "moda": datos.mode().tolist(),
    "rango": datos.max() - datos.min(),
    "varianza_muestral": datos.var(ddof=1),
    "desviacion_muestral": datos.std(ddof=1),
    "q1": datos.quantile(0.25),
    "q3": datos.quantile(0.75),
}

print(pd.Series(resumen))

fig, axes = plt.subplots(1, 2, figsize=(10, 4))
datos.plot(kind="hist", bins=6, ax=axes[0], color="#0b7a75", edgecolor="white")
axes[0].set_title("Histograma")
axes[0].set_xlabel("Puntaje")

axes[1].boxplot(datos, vert=True)
axes[1].set_title("Diagrama de caja")
axes[1].set_ylabel("Puntaje")

plt.tight_layout()
plt.show()

