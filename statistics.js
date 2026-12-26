"use strict";
// Нижняя граница Клоппера — Пирсона: ищем p, при котором P(X >= x) = alpha.
function exactLower(x, n, alpha) {
  if (x === 0) return 0;
  if (x === n) return alpha ** (1 / n);
  let logChoose = 0;
  for (let i = 1; i <= Math.min(x, n - x); i++) logChoose += Math.log((n - i + 1) / i);
  // При низком одностороннем уровне искомая граница может превышать x/n.
  let lo = 0,
    hi = alpha > 0.5 ? 1 : x / n;
  for (let step = 0; step < 48; step++) {
    const p = (lo + hi) / 2;
    const mass = Math.exp(logChoose + x * Math.log(p) + (n - x) * Math.log1p(-p));
    let term = mass;
    let tail = term;
    if (p > x / n) {
      let below = 0;
      for (let k = x; k > 0 && below < 1 - alpha && term > below * 1e-15; k--) {
        term *= ((k / (n - k + 1)) * (1 - p)) / p;
        below += term;
      }
      tail = 1 - below;
    } else {
      for (let k = x; k < n && tail < alpha && term > tail * 1e-15; k++) {
        term *= (((n - k) / (k + 1)) * p) / (1 - p);
        tail += term;
      }
    }
    if (tail < alpha) lo = p;
    else hi = p;
  }
  return (lo + hi) / 2;
}

// Инверсия функции распределения нормального закона на положительной полуоси.
function normalQuantile(prob) {
  const target = Math.abs(prob - 0.5);
  let lo = 0,
    hi = 6;
  for (let i = 0; i < 50; i++) {
    const z = (lo + hi) / 2;
    // Ряд для интеграла плотности от 0 до z.
    let term = z,
      sum = z;
    for (let k = 1; term > sum * 1e-16; k++) {
      term *= (z * z) / (2 * k + 1);
      sum += term;
    }
    if ((sum * Math.exp((-z * z) / 2)) / Math.sqrt(2 * Math.PI) < target) lo = z;
    else hi = z;
  }
  return (Math.sign(prob - 0.5) * (lo + hi)) / 2;
}

// Границы [нижняя, верхняя] в долях единицы для каждого метода.
function intervals(n, x, level, side) {
  const two = side === "both";
  const alpha = (100 - level) / (two ? 200 : 100);
  const z = normalQuantile(1 - alpha);
  const p = x / n,
    m = n + z * z,
    adjusted = (x + (z * z) / 2) / m;
  const around = (center, r) => [center - r, center + r];
  const wald = (q, size) => around(q, z * Math.sqrt((q * (1 - q)) / size));
  const ranges = {
    Wilson: around(adjusted, (z * Math.sqrt(n * p * (1 - p) + (z * z) / 4)) / m),
    "Adjusted Wald": wald(adjusted, m),
    Exact: [
      side === "upper" ? 0 : exactLower(x, n, alpha),
      side === "lower" ? 1 : 1 - exactLower(n - x, n, alpha),
    ],
    Wald: wald(p, n),
  };
  return Object.entries(ranges).map(([name, [a, b]]) => ({
    name,
    bounds: [
      side === "upper" || x === 0 ? 0 : Math.min(1, Math.max(0, a)),
      side === "lower" || x === n ? 1 : Math.max(0, Math.min(1, b)),
    ],
  }));
}
