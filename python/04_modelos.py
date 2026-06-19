"""Modulo IV: regresion lineal, diagnostico basico y logistica."""

import numpy as np
import pandas as pd
import statsmodels.api as sm
from sklearn.linear_model import LogisticRegression


df = pd.DataFrame(
    {
        "horas_estudio": [1, 2, 3, 4, 5, 6, 7, 8],
        "puntaje": [3.1, 4.0, 5.2, 6.9, 7.4, 8.8, 10.1, 11.0],
    }
)

X = sm.add_constant(df["horas_estudio"])
modelo = sm.OLS(df["puntaje"], X).fit()
print(modelo.summary())

df["predicho"] = modelo.predict(X)
df["residuo"] = df["puntaje"] - df["predicho"]
print(df)

# Regresion logistica binaria
clientes = pd.DataFrame(
    {
        "score": [500, 540, 560, 590, 610, 630, 650, 690, 720, 760],
        "compra": [0, 0, 0, 0, 1, 1, 1, 1, 1, 1],
    }
)

logit = LogisticRegression()
logit.fit(clientes[["score"]], clientes["compra"])

probabilidades = logit.predict_proba(clientes[["score"]])[:, 1]
clientes["prob_compra"] = probabilidades
print(clientes)
print("Intercepto:", logit.intercept_[0])
print("Coeficiente score:", logit.coef_[0][0])
print("Odds ratio score:", np.exp(logit.coef_[0][0]))

