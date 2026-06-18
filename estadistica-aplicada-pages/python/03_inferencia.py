"""Modulo III: intervalos de confianza y pruebas de hipotesis."""

import numpy as np
from scipy import stats


n = 64
xbar = 73.4
s = 12.8
mu0 = 70
confianza = 0.95
alpha = 1 - confianza

se = s / np.sqrt(n)
t_critico = stats.t.ppf(1 - alpha / 2, df=n - 1)
li = xbar - t_critico * se
ls = xbar + t_critico * se

t_stat = (xbar - mu0) / se
p_valor = 2 * (1 - stats.t.cdf(abs(t_stat), df=n - 1))

print(f"IC {confianza:.0%}: [{li:.3f}, {ls:.3f}]")
print(f"t = {t_stat:.3f}")
print(f"p-valor = {p_valor:.5f}")

# Ejemplo ANOVA de una via
grupo_a = [71, 69, 74, 72, 70]
grupo_b = [76, 78, 77, 75, 79]
grupo_c = [68, 66, 70, 67, 69]
f_stat, p_anova = stats.f_oneway(grupo_a, grupo_b, grupo_c)
print(f"ANOVA F = {f_stat:.3f}, p = {p_anova:.5f}")

