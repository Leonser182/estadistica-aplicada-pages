"""Modulo II: probabilidad, distribuciones y Bayes."""

from scipy.stats import binom, poisson, norm


# Binomial: exitos en n ensayos independientes
n = 12
p = 0.35
k = 4
print("Binomial P(X = k):", binom.pmf(k, n, p))
print("Binomial P(X <= k):", binom.cdf(k, n, p))

# Poisson: conteo de eventos en un intervalo
lam = 3.5
print("Poisson P(X = k):", poisson.pmf(k, lam))

# Normal: probabilidad acumulada
mu = 100
sigma = 15
x = 110
print("Normal P(X <= x):", norm.cdf(x, loc=mu, scale=sigma))

# Bayes: P(A|B) = P(B|A)P(A) / [P(B|A)P(A) + P(B|no A)P(no A)]
prior = 0.08
sensitivity = 0.92
false_positive = 0.12
posterior = (sensitivity * prior) / (sensitivity * prior + false_positive * (1 - prior))
print("Bayes P(A|B):", posterior)

