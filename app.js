(() => {
  const VALID_ROUTES = ["home", "binomial", "poisson", "geometric"];

  const state = {
    route: "home",
    n: 10,
    p: 0.5,
    k: 5,
  };

  // --- Navigation ---
  function setRoute(route) {
    if (!VALID_ROUTES.includes(route)) {
      route = "home";
    }
    state.route = route;

    document.querySelectorAll(".nav-link").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.route === route);
    });

    document.querySelectorAll(".view").forEach((section) => {
      const isMatch = section.id === `view-${route}`;
      section.hidden = !isMatch;
      section.classList.toggle("active", isMatch);
    });

    if (window.location.hash !== `#${route}`) {
      history.replaceState(null, "", `#${route}`);
    }
  }

  document.addEventListener("click", (event) => {
    const target = event.target.closest("[data-route]");
    if (target) {
      setRoute(target.dataset.route);
    }
  });

  window.addEventListener("hashchange", () => {
    const hashRoute = window.location.hash.replace("#", "");
    setRoute(hashRoute || "home");
  });

  // --- Binomial Math ---
  // Log-factorial table cache for numerical stability up to n = 100
  const logFactCache = [0];
  function logFactorial(num) {
    for (let i = logFactCache.length; i <= num; i += 1) {
      logFactCache[i] = logFactCache[i - 1] + Math.log(i);
    }
    return logFactCache[num];
  }

  function binomialPMF(n, p, k) {
    if (k < 0 || k > n) return 0;
    if (p === 0) return k === 0 ? 1 : 0;
    if (p === 1) return k === n ? 1 : 0;

    const logCoeff = logFactorial(n) - logFactorial(k) - logFactorial(n - k);
    const logProb = k * Math.log(p) + (n - k) * Math.log(1 - p);
    return Math.exp(logCoeff + logProb);
  }

  function computeBinomialDistribution(n, p) {
    const pmf = new Array(n + 1);
    for (let k = 0; k <= n; k += 1) {
      pmf[k] = binomialPMF(n, p, k);
    }
    return pmf;
  }

  // --- DOM Elements for Binomial ---
  const nSlider = document.getElementById("binom-n");
  const nInput = document.getElementById("binom-n-num");
  const pSlider = document.getElementById("binom-p");
  const pInput = document.getElementById("binom-p-num");
  const kSlider = document.getElementById("binom-k");
  const kInput = document.getElementById("binom-k-num");

  const statMean = document.getElementById("stat-mean");
  const statVar = document.getElementById("stat-var");
  const statStd = document.getElementById("stat-std");
  const selectedKLabel = document.getElementById("selected-k-label");
  const probEq = document.getElementById("prob-eq");
  const probLe = document.getElementById("prob-le");
  const probGe = document.getElementById("prob-ge");
  const chartHoverInfo = document.getElementById("chart-hover-info");
  const chartSvg = document.getElementById("binomial-chart");

  function clamp(val, min, max) {
    return Math.min(Math.max(val, min), max);
  }

  function syncInputs() {
    nSlider.value = state.n;
    nInput.value = state.n;

    pSlider.value = state.p;
    pInput.value = state.p.toFixed(2);

    kSlider.max = state.n;
    kInput.max = state.n;
    state.k = clamp(state.k, 0, state.n);
    kSlider.value = state.k;
    kInput.value = state.k;
  }

  function renderBinomial() {
    syncInputs();

    const { n, p, k } = state;
    const pmf = computeBinomialDistribution(n, p);

    // Summary statistics
    const mean = n * p;
    const variance = n * p * (1 - p);
    const stdDev = Math.sqrt(variance);

    statMean.textContent = mean.toFixed(4);
    statVar.textContent = variance.toFixed(4);
    statStd.textContent = stdDev.toFixed(4);

    // Probabilities at k
    let pLe = 0;
    for (let i = 0; i <= k; i += 1) {
      pLe += pmf[i];
    }
    let pGe = 0;
    for (let i = k; i <= n; i += 1) {
      pGe += pmf[i];
    }

    selectedKLabel.textContent = k;
    probEq.textContent = pmf[k].toFixed(4);
    probLe.textContent = Math.min(pLe, 1).toFixed(4);
    probGe.textContent = Math.min(pGe, 1).toFixed(4);
    chartHoverInfo.textContent = `k = ${k}, P(X = ${k}) = ${pmf[k].toFixed(6)}`;

    renderChart(pmf, n, k);
  }

  function createSvgEl(tag, attrs = {}) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.entries(attrs).forEach(([key, value]) => {
      el.setAttribute(key, String(value));
    });
    return el;
  }

  function renderChart(pmf, n, selectedK) {
    const width = 720;
    const height = 400;
    const margin = { top: 24, right: 20, bottom: 48, left: 60 };
    const plotW = width - margin.left - margin.right;
    const plotH = height - margin.top - margin.bottom;

    chartSvg.replaceChildren();

    const maxProb = Math.max(...pmf, 0.05);
    const yMax = Math.min(1, maxProb * 1.15);

    // Horizontal grid lines & Y-axis labels
    const ticks = 5;
    for (let i = 0; i <= ticks; i += 1) {
      const val = (yMax * i) / ticks;
      const y = margin.top + plotH - (val / yMax) * plotH;

      chartSvg.appendChild(
        createSvgEl("line", {
          x1: margin.left,
          y1: y,
          x2: width - margin.right,
          y2: y,
          stroke: "#e2e8f0",
          "stroke-width": 1,
        })
      );

      const label = createSvgEl("text", {
        x: margin.left - 8,
        y: y + 4,
        "text-anchor": "end",
        "font-size": 11,
        fill: "#5a667a",
        "font-family": "ui-monospace, SFMono-Regular, Menlo, monospace",
      });
      label.textContent = val.toFixed(2);
      chartSvg.appendChild(label);
    }

    // Axes
    chartSvg.appendChild(
      createSvgEl("line", {
        x1: margin.left,
        y1: margin.top,
        x2: margin.left,
        y2: margin.top + plotH,
        stroke: "#94a3b8",
        "stroke-width": 1.2,
      })
    );
    chartSvg.appendChild(
      createSvgEl("line", {
        x1: margin.left,
        y1: margin.top + plotH,
        x2: width - margin.right,
        y2: margin.top + plotH,
        stroke: "#94a3b8",
        "stroke-width": 1.2,
      })
    );

    // Bars
    const count = n + 1;
    const step = plotW / count;
    const barW = Math.max(2, step * 0.72);
    const xLabelEvery = count <= 20 ? 1 : Math.ceil(count / 15);

    for (let i = 0; i <= n; i += 1) {
      const prob = pmf[i];
      const barH = (prob / yMax) * plotH;
      const x = margin.left + i * step + (step - barW) / 2;
      const y = margin.top + plotH - barH;
      const isSelected = i === selectedK;

      const rect = createSvgEl("rect", {
        x,
        y,
        width: barW,
        height: Math.max(barH, 1),
        rx: barW > 6 ? 2 : 0,
        fill: isSelected ? "#2563eb" : "#93c5fd",
        class: "chart-bar",
      });

      const title = createSvgEl("title");
      title.textContent = `k = ${i}, P(X = ${i}) = ${prob.toFixed(6)}`;
      rect.appendChild(title);

      rect.addEventListener("mouseenter", () => {
        chartHoverInfo.textContent = `k = ${i}, P(X = ${i}) = ${prob.toFixed(6)}`;
      });

      rect.addEventListener("mouseleave", () => {
        chartHoverInfo.textContent = `k = ${state.k}, P(X = ${state.k}) = ${pmf[state.k].toFixed(6)}`;
      });

      rect.addEventListener("click", () => {
        state.k = i;
        renderBinomial();
      });

      chartSvg.appendChild(rect);

      // X-axis tick labels
      if (i % xLabelEvery === 0 || i === n) {
        const xLabel = createSvgEl("text", {
          x: x + barW / 2,
          y: margin.top + plotH + 18,
          "text-anchor": "middle",
          "font-size": 11,
          fill: isSelected ? "#2563eb" : "#5a667a",
          "font-weight": isSelected ? "700" : "400",
          "font-family": "ui-monospace, SFMono-Regular, Menlo, monospace",
        });
        xLabel.textContent = i;
        chartSvg.appendChild(xLabel);
      }
    }

    // Axis titles
    const xTitle = createSvgEl("text", {
      x: margin.left + plotW / 2,
      y: height - 8,
      "text-anchor": "middle",
      "font-size": 12,
      fill: "#475569",
      "font-weight": "600",
    });
    xTitle.textContent = "Number of successes (k)";
    chartSvg.appendChild(xTitle);

    const yTitle = createSvgEl("text", {
      x: 16,
      y: margin.top + plotH / 2,
      "text-anchor": "middle",
      "font-size": 12,
      fill: "#475569",
      "font-weight": "600",
      transform: `rotate(-90 16 ${margin.top + plotH / 2})`,
    });
    yTitle.textContent = "P(X = k)";
    chartSvg.appendChild(yTitle);
  }

  // --- Event Listeners ---
  nSlider.addEventListener("input", () => {
    state.n = clamp(parseInt(nSlider.value, 10) || 1, 1, 100);
    renderBinomial();
  });

  nInput.addEventListener("change", () => {
    state.n = clamp(parseInt(nInput.value, 10) || 1, 1, 100);
    renderBinomial();
  });

  pSlider.addEventListener("input", () => {
    state.p = clamp(parseFloat(pSlider.value) || 0, 0, 1);
    renderBinomial();
  });

  pInput.addEventListener("change", () => {
    const parsed = parseFloat(pInput.value);
    state.p = Number.isNaN(parsed) ? 0.5 : clamp(parsed, 0, 1);
    renderBinomial();
  });

  kSlider.addEventListener("input", () => {
    state.k = clamp(parseInt(kSlider.value, 10) || 0, 0, state.n);
    renderBinomial();
  });

  kInput.addEventListener("change", () => {
    const parsed = parseInt(kInput.value, 10);
    state.k = Number.isNaN(parsed) ? 0 : clamp(parsed, 0, state.n);
    renderBinomial();
  });

  // --- Initialize ---
  const initialRoute = window.location.hash.replace("#", "") || "home";
  setRoute(initialRoute);
  renderBinomial();
})();
