(function () {
  function parseNumbers(text) {
    return String(text || "")
      .split(/[\s,;]+/)
      .map((value) => Number(value.trim()))
      .filter((value) => Number.isFinite(value));
  }

  function parsePairs(text) {
    return String(text || "")
      .split(/\n+/)
      .map((row) => row.trim())
      .filter(Boolean)
      .map((row) => row.split(/[\s,;]+/).map(Number))
      .filter((row) => row.length >= 2 && Number.isFinite(row[0]) && Number.isFinite(row[1]))
      .map(([x, y]) => ({ x, y }));
  }

  function sum(values) {
    return values.reduce((acc, value) => acc + value, 0);
  }

  function mean(values) {
    return values.length ? sum(values) / values.length : NaN;
  }

  function median(values) {
    if (!values.length) return NaN;
    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  }

  function mode(values) {
    if (!values.length) return NaN;
    const counts = new Map();
    values.forEach((value) => counts.set(value, (counts.get(value) || 0) + 1));
    const best = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0];
    return best[1] > 1 ? best[0] : "Sin moda";
  }

  function variance(values, sample = true) {
    if (values.length < (sample ? 2 : 1)) return NaN;
    const avg = mean(values);
    const numerator = values.reduce((acc, value) => acc + (value - avg) ** 2, 0);
    return numerator / (values.length - (sample ? 1 : 0));
  }

  function quantile(values, q) {
    if (!values.length) return NaN;
    const sorted = [...values].sort((a, b) => a - b);
    const pos = (sorted.length - 1) * q;
    const base = Math.floor(pos);
    const rest = pos - base;
    return sorted[base + 1] === undefined ? sorted[base] : sorted[base] + rest * (sorted[base + 1] - sorted[base]);
  }

  function erf(x) {
    const sign = x >= 0 ? 1 : -1;
    const abs = Math.abs(x);
    const t = 1 / (1 + 0.3275911 * abs);
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-abs * abs);
    return sign * y;
  }

  function normalCDF(x, mu = 0, sigma = 1) {
    return 0.5 * (1 + erf((x - mu) / (sigma * Math.SQRT2)));
  }

  function normalPDF(x, mu = 0, sigma = 1) {
    return Math.exp(-0.5 * ((x - mu) / sigma) ** 2) / (sigma * Math.sqrt(2 * Math.PI));
  }

  function normalInv(p) {
    if (p <= 0 || p >= 1) return NaN;
    const a = [-39.6968302866538, 220.946098424521, -275.928510446969, 138.357751867269, -30.6647980661472, 2.50662827745924];
    const b = [-54.4760987982241, 161.585836858041, -155.698979859887, 66.8013118877197, -13.2806815528857];
    const c = [-0.00778489400243029, -0.322396458041136, -2.40075827716184, -2.54973253934373, 4.37466414146497, 2.93816398269878];
    const d = [0.00778469570904146, 0.32246712907004, 2.445134137143, 3.75440866190742];
    const plow = 0.02425;
    const phigh = 1 - plow;
    let q;
    let r;
    if (p < plow) {
      q = Math.sqrt(-2 * Math.log(p));
      return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
        ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
    }
    if (p <= phigh) {
      q = p - 0.5;
      r = q * q;
      return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q /
        (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
    }
    q = Math.sqrt(-2 * Math.log(1 - p));
    return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }

  function factorial(n) {
    if (n < 0) return NaN;
    let out = 1;
    for (let i = 2; i <= n; i += 1) out *= i;
    return out;
  }

  function combination(n, k) {
    if (k < 0 || k > n) return 0;
    const small = Math.min(k, n - k);
    let out = 1;
    for (let i = 1; i <= small; i += 1) out = (out * (n - small + i)) / i;
    return out;
  }

  function binomialPMF(n, p, k) {
    return combination(n, k) * p ** k * (1 - p) ** (n - k);
  }

  function poissonPMF(lambda, k) {
    return Math.exp(-lambda) * lambda ** k / factorial(k);
  }

  function linearRegression(points) {
    const n = points.length;
    if (n < 2) return null;
    const xs = points.map((point) => point.x);
    const ys = points.map((point) => point.y);
    const xbar = mean(xs);
    const ybar = mean(ys);
    const sxx = xs.reduce((acc, x) => acc + (x - xbar) ** 2, 0);
    const sxy = points.reduce((acc, point) => acc + (point.x - xbar) * (point.y - ybar), 0);
    const slope = sxy / sxx;
    const intercept = ybar - slope * xbar;
    const sst = ys.reduce((acc, y) => acc + (y - ybar) ** 2, 0);
    const sse = points.reduce((acc, point) => acc + (point.y - (intercept + slope * point.x)) ** 2, 0);
    return { slope, intercept, r2: 1 - sse / sst };
  }

  function fmt(value, digits = 3) {
    if (typeof value === "string") return value;
    if (!Number.isFinite(value)) return "-";
    return Number(value.toFixed(digits)).toLocaleString("es-CO");
  }

  window.StatsCore = {
    parseNumbers,
    parsePairs,
    mean,
    median,
    mode,
    variance,
    quantile,
    normalCDF,
    normalPDF,
    normalInv,
    binomialPMF,
    poissonPMF,
    linearRegression,
    fmt,
  };
})();

