(function () {
  const S = window.StatsCore;

  function setupCanvas(canvas) {
    const ratio = window.devicePixelRatio || 1;
    const box = canvas.getBoundingClientRect();
    canvas.width = Math.max(320, Math.floor(box.width * ratio));
    canvas.height = Math.max(220, Math.floor(box.height * ratio));
    const ctx = canvas.getContext("2d");
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    return { ctx, width: box.width, height: box.height };
  }

  function axes(ctx, width, height, pad = 34) {
    ctx.strokeStyle = "#d9dee7";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad, pad / 2);
    ctx.lineTo(pad, height - pad);
    ctx.lineTo(width - pad / 2, height - pad);
    ctx.stroke();
  }

  function drawHistogram(canvas, values) {
    const { ctx, width, height } = setupCanvas(canvas);
    ctx.clearRect(0, 0, width, height);
    axes(ctx, width, height);
    if (!values.length) return;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const bins = Math.max(4, Math.min(10, Math.ceil(Math.sqrt(values.length))));
    const span = max - min || 1;
    const counts = Array.from({ length: bins }, () => 0);
    values.forEach((value) => {
      const index = Math.min(bins - 1, Math.floor(((value - min) / span) * bins));
      counts[index] += 1;
    });
    const pad = 34;
    const chartW = width - pad * 1.5;
    const chartH = height - pad * 1.6;
    const maxCount = Math.max(...counts);
    const barW = chartW / bins;
    counts.forEach((count, index) => {
      const barH = (count / maxCount) * (chartH - 20);
      const x = pad + index * barW + 4;
      const y = height - pad - barH;
      ctx.fillStyle = index % 2 ? "#c4562e" : "#0b7a75";
      ctx.fillRect(x, y, Math.max(4, barW - 8), barH);
      ctx.fillStyle = "#667085";
      ctx.font = "11px system-ui";
      ctx.fillText(String(count), x + 2, y - 5);
    });
    const q1 = S.quantile(values, 0.25);
    const q2 = S.quantile(values, 0.5);
    const q3 = S.quantile(values, 0.75);
    const scale = (value) => pad + ((value - min) / span) * chartW;
    const boxY = 18;
    ctx.strokeStyle = "#1e2633";
    ctx.fillStyle = "rgba(213, 160, 33, 0.22)";
    ctx.fillRect(scale(q1), boxY, Math.max(4, scale(q3) - scale(q1)), 18);
    ctx.strokeRect(scale(q1), boxY, Math.max(4, scale(q3) - scale(q1)), 18);
    ctx.beginPath();
    ctx.moveTo(scale(q2), boxY - 4);
    ctx.lineTo(scale(q2), boxY + 22);
    ctx.moveTo(scale(min), boxY + 9);
    ctx.lineTo(scale(q1), boxY + 9);
    ctx.moveTo(scale(q3), boxY + 9);
    ctx.lineTo(scale(max), boxY + 9);
    ctx.stroke();
  }

  function drawDistribution(canvas, mode, params) {
    const { ctx, width, height } = setupCanvas(canvas);
    ctx.clearRect(0, 0, width, height);
    axes(ctx, width, height);
    const pad = 34;
    const chartW = width - pad * 1.5;
    const chartH = height - pad * 1.6;
    if (mode === "normal") {
      const { mu, sigma, x } = params;
      const start = mu - 4 * sigma;
      const end = mu + 4 * sigma;
      const maxY = S.normalPDF(mu, mu, sigma);
      ctx.beginPath();
      for (let i = 0; i <= 160; i += 1) {
        const value = start + (i / 160) * (end - start);
        const y = S.normalPDF(value, mu, sigma);
        const px = pad + ((value - start) / (end - start)) * chartW;
        const py = height - pad - (y / maxY) * (chartH - 16);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = "#0b7a75";
      ctx.lineWidth = 3;
      ctx.stroke();
      const marker = pad + ((x - start) / (end - start)) * chartW;
      ctx.strokeStyle = "#c4562e";
      ctx.beginPath();
      ctx.moveTo(marker, pad / 2);
      ctx.lineTo(marker, height - pad);
      ctx.stroke();
      return;
    }
    const values = [];
    if (mode === "binomial") {
      for (let k = 0; k <= params.n; k += 1) values.push({ k, p: S.binomialPMF(params.n, params.p, k) });
    } else {
      const maxK = Math.max(8, Math.ceil(params.lambda + 4 * Math.sqrt(params.lambda)));
      for (let k = 0; k <= maxK; k += 1) values.push({ k, p: S.poissonPMF(params.lambda, k) });
    }
    const maxP = Math.max(...values.map((value) => value.p));
    const barW = chartW / values.length;
    values.forEach((value, index) => {
      const barH = (value.p / maxP) * (chartH - 14);
      const x = pad + index * barW + 2;
      const y = height - pad - barH;
      ctx.fillStyle = value.k === params.k ? "#c4562e" : "#0b7a75";
      ctx.fillRect(x, y, Math.max(3, barW - 4), barH);
    });
  }

  function drawInterval(canvas, lower, upper, center, mu0) {
    const { ctx, width, height } = setupCanvas(canvas);
    ctx.clearRect(0, 0, width, height);
    const pad = 36;
    const min = Math.min(lower, mu0, center) - Math.abs(upper - lower) * 0.35;
    const max = Math.max(upper, mu0, center) + Math.abs(upper - lower) * 0.35;
    const scale = (value) => pad + ((value - min) / (max - min || 1)) * (width - pad * 2);
    ctx.strokeStyle = "#d9dee7";
    ctx.beginPath();
    ctx.moveTo(pad, height / 2);
    ctx.lineTo(width - pad, height / 2);
    ctx.stroke();
    ctx.strokeStyle = "#0b7a75";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(scale(lower), height / 2);
    ctx.lineTo(scale(upper), height / 2);
    ctx.stroke();
    ctx.fillStyle = "#0b7a75";
    ctx.beginPath();
    ctx.arc(scale(center), height / 2, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#c4562e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(scale(mu0), height / 2 - 38);
    ctx.lineTo(scale(mu0), height / 2 + 38);
    ctx.stroke();
    ctx.fillStyle = "#667085";
    ctx.font = "12px system-ui";
    ctx.fillText("LI " + S.fmt(lower), scale(lower) - 24, height / 2 + 34);
    ctx.fillText("LS " + S.fmt(upper), scale(upper) - 24, height / 2 + 34);
    ctx.fillText("H0", scale(mu0) - 9, height / 2 - 44);
  }

  function drawRegression(canvas, points, model) {
    const { ctx, width, height } = setupCanvas(canvas);
    ctx.clearRect(0, 0, width, height);
    axes(ctx, width, height);
    if (!points.length || !model) return;
    const pad = 36;
    const xs = points.map((point) => point.x);
    const ys = points.map((point) => point.y);
    const xmin = Math.min(...xs);
    const xmax = Math.max(...xs);
    const ymin = Math.min(...ys);
    const ymax = Math.max(...ys);
    const xspan = xmax - xmin || 1;
    const yspan = ymax - ymin || 1;
    const sx = (x) => pad + ((x - xmin) / xspan) * (width - pad * 1.6);
    const sy = (y) => height - pad - ((y - ymin) / yspan) * (height - pad * 1.6);
    ctx.fillStyle = "#0b7a75";
    points.forEach((point) => {
      ctx.beginPath();
      ctx.arc(sx(point.x), sy(point.y), 4, 0, Math.PI * 2);
      ctx.fill();
    });
    const y1 = model.intercept + model.slope * xmin;
    const y2 = model.intercept + model.slope * xmax;
    ctx.strokeStyle = "#c4562e";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(sx(xmin), sy(y1));
    ctx.lineTo(sx(xmax), sy(y2));
    ctx.stroke();
  }

  function initCourseMap() {
    const canvas = document.querySelector("[data-widget='course-map']");
    if (!canvas) return;
    const draw = () => {
      const { ctx, width, height } = setupCanvas(canvas);
      ctx.clearRect(0, 0, width, height);
      const colors = ["#0b7a75", "#c4562e", "#6c4f7d", "#44775d"];
      const labels = ["Descriptiva", "Probabilidad", "Inferencia", "Modelos"];
      const nodes = [
        [0.2, 0.28],
        [0.78, 0.25],
        [0.25, 0.72],
        [0.76, 0.72],
      ];
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#d9dee7";
      [[0, 1], [0, 2], [1, 3], [2, 3], [0, 3]].forEach(([a, b]) => {
        ctx.beginPath();
        ctx.moveTo(nodes[a][0] * width, nodes[a][1] * height);
        ctx.lineTo(nodes[b][0] * width, nodes[b][1] * height);
        ctx.stroke();
      });
      nodes.forEach(([x, y], index) => {
        const px = x * width;
        const py = y * height;
        ctx.fillStyle = colors[index];
        ctx.beginPath();
        ctx.arc(px, py, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.font = "700 13px system-ui";
        ctx.textAlign = "center";
        ctx.fillText("M" + (index + 1), px, py + 4);
        ctx.fillStyle = "#1e2633";
        ctx.font = "700 12px system-ui";
        ctx.fillText(labels[index], px, py + 56);
      });
      ctx.textAlign = "start";
    };
    draw();
    window.addEventListener("resize", draw);
  }

  function initDescriptive() {
    const root = document.querySelector("[data-widget='descriptive']");
    if (!root) return;
    const input = root.querySelector("textarea");
    const canvas = root.querySelector("canvas");
    const tiles = root.querySelectorAll("[data-stat]");
    const update = () => {
      const values = S.parseNumbers(input.value);
      const variance = S.variance(values);
      const results = {
        n: values.length,
        media: S.mean(values),
        mediana: S.median(values),
        moda: S.mode(values),
        rango: values.length ? Math.max(...values) - Math.min(...values) : NaN,
        varianza: variance,
        desviacion: Math.sqrt(variance),
      };
      tiles.forEach((tile) => {
        const key = tile.dataset.stat;
        tile.querySelector("strong").textContent = key === "n" ? results[key] : S.fmt(results[key]);
      });
      drawHistogram(canvas, values);
    };
    input.addEventListener("input", update);
    window.addEventListener("resize", update);
    update();
  }

  function initProbability() {
    const root = document.querySelector("[data-widget='probability']");
    if (!root) return;
    const buttons = root.querySelectorAll(".segmented button");
    const groups = root.querySelectorAll("[data-dist-controls]");
    const canvas = root.querySelector("canvas");
    const output = root.querySelector("[data-prob-output]");
    const bayes = root.querySelector("[data-bayes-output]");
    let mode = "binomial";
    const update = () => {
      groups.forEach((group) => {
        group.hidden = group.dataset.distControls !== mode;
      });
      buttons.forEach((button) => button.classList.toggle("active", button.dataset.dist === mode));
      let probability = 0;
      let params = {};
      if (mode === "binomial") {
        params = {
          n: Number(root.querySelector("#bin-n").value),
          p: Number(root.querySelector("#bin-p").value),
          k: Number(root.querySelector("#bin-k").value),
        };
        probability = S.binomialPMF(params.n, params.p, params.k);
        output.textContent = "P(X = k) = " + S.fmt(probability, 5);
      } else if (mode === "poisson") {
        params = {
          lambda: Number(root.querySelector("#poi-lambda").value),
          k: Number(root.querySelector("#poi-k").value),
        };
        probability = S.poissonPMF(params.lambda, params.k);
        output.textContent = "P(X = k) = " + S.fmt(probability, 5);
      } else {
        params = {
          mu: Number(root.querySelector("#norm-mu").value),
          sigma: Number(root.querySelector("#norm-sigma").value),
          x: Number(root.querySelector("#norm-x").value),
        };
        probability = S.normalCDF(params.x, params.mu, params.sigma);
        output.textContent = "P(X <= x) = " + S.fmt(probability, 5);
      }
      const prior = Number(root.querySelector("#bayes-prior").value);
      const sensitivity = Number(root.querySelector("#bayes-sens").value);
      const falsePositive = Number(root.querySelector("#bayes-fp").value);
      const posterior = (sensitivity * prior) / (sensitivity * prior + falsePositive * (1 - prior));
      bayes.textContent = "P(A | B) = " + S.fmt(posterior, 5);
      drawDistribution(canvas, mode, params);
    };
    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        mode = button.dataset.dist;
        update();
      });
    });
    root.querySelectorAll("input").forEach((input) => input.addEventListener("input", update));
    window.addEventListener("resize", update);
    update();
  }

  function initInference() {
    const root = document.querySelector("[data-widget='inference']");
    if (!root) return;
    const canvas = root.querySelector("canvas");
    const output = root.querySelector("[data-inference-output]");
    const update = () => {
      const n = Number(root.querySelector("#inf-n").value);
      const xbar = Number(root.querySelector("#inf-mean").value);
      const sd = Number(root.querySelector("#inf-sd").value);
      const mu0 = Number(root.querySelector("#inf-mu0").value);
      const conf = Number(root.querySelector("#inf-conf").value);
      const se = sd / Math.sqrt(n);
      const zcrit = S.normalInv(1 - (1 - conf) / 2);
      const lower = xbar - zcrit * se;
      const upper = xbar + zcrit * se;
      const z = (xbar - mu0) / se;
      const p = 2 * (1 - S.normalCDF(Math.abs(z)));
      output.textContent = `IC ${Math.round(conf * 100)}%: [${S.fmt(lower)}, ${S.fmt(upper)}] | z = ${S.fmt(z)} | p = ${S.fmt(p, 5)}`;
      drawInterval(canvas, lower, upper, xbar, mu0);
    };
    root.querySelectorAll("input, select").forEach((input) => input.addEventListener("input", update));
    window.addEventListener("resize", update);
    update();
  }

  function initRegression() {
    const root = document.querySelector("[data-widget='regression']");
    if (!root) return;
    const textarea = root.querySelector("textarea");
    const canvas = root.querySelector("canvas");
    const output = root.querySelector("[data-reg-output]");
    const logisticOut = root.querySelector("[data-logistic-output]");
    const update = () => {
      const points = S.parsePairs(textarea.value);
      const model = S.linearRegression(points);
      if (model) {
        output.textContent = `y = ${S.fmt(model.intercept)} + ${S.fmt(model.slope)}x | R2 = ${S.fmt(model.r2, 4)}`;
      } else {
        output.textContent = "Ingrese al menos dos pares x,y.";
      }
      const b0 = Number(root.querySelector("#log-b0").value);
      const b1 = Number(root.querySelector("#log-b1").value);
      const x = Number(root.querySelector("#log-x").value);
      const p = 1 / (1 + Math.exp(-(b0 + b1 * x)));
      logisticOut.textContent = `p(Y=1) = ${S.fmt(p, 5)}`;
      drawRegression(canvas, points, model);
    };
    root.querySelectorAll("textarea, input").forEach((input) => input.addEventListener("input", update));
    window.addEventListener("resize", update);
    update();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initCourseMap();
    initDescriptive();
    initProbability();
    initInference();
    initRegression();
  });
})();

