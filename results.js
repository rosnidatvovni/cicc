"use strict";
const colors = { Wilson: "#3466f6", "Adjusted Wald": "#8c59e8", Exact: "#0baa91", Wald: "#f29938" };
const fmt = (value) =>
  value.toLocaleString("ru-RU", {
    maximumFractionDigits: value < 0.1 || (value > 99.9 && value < 100) ? 5 : 2,
  });
const pct = (value) => fmt(100 * value) + "%";
const margin = (lower, upper) => `${fmt((upper - lower) * 50)} п.п.`;

function methodCell(name) {
  return `<td><i style="--c:${colors[name]}"></i>${name}</td>`;
}

function renderTable(ranges) {
  document.querySelector("#results tbody").innerHTML = ranges
    .map(
      ({ name, bounds: [lower, upper] }) => `
 <tr>
  ${methodCell(name)}
  <td>${pct(lower)}</td>
  <td>${pct(upper)}</td>
  <td>${margin(lower, upper)}</td>
 </tr>`,
    )
    .join("");
}

function renderBatchResults({ loading, rows }, { level, side }) {
  const summary = document.querySelector("#batch-summary");
  document.querySelector("#batch-results .table-scroll").hidden = !!loading;
  if (loading) {
    summary.textContent = "Читаем таблицу…";
    return;
  }

  const errors = rows.filter((row) => row.error).length;
  summary.textContent = `Строк: ${fmt(rows.length)}. Рассчитано: ${fmt(rows.length - errors)}. С ошибками: ${fmt(errors)}.`;
  document.querySelector("#batch-results tbody").innerHTML = rows.map(({ line, n, x, error }) => {
    const rowHeader = `<th scope="row">${fmt(line)}</th>`;
    if (error) return `<tr>${rowHeader}<td class="row-error" colspan="7">${error}</td></tr>`;

    const cells = intervals(n, x, level, side).map(({ bounds: [lower, upper] }) =>
      `<td>${pct(lower)}–${pct(upper)}<small>${margin(lower, upper)}</small></td>`,
    );
    return `<tr>${rowHeader}<td>${fmt(x)}</td><td>${fmt(n)}</td><td>${pct(x / n)}</td>${cells.join("")}</tr>`;
  }).join("");
}

function renderEdgeComparison({ n, x, level, side }, ranges) {
  const p = x / n;
  const extreme = x === 0 || x === n;
  document.querySelector("#edge").hidden = !extreme;
  document.querySelector("#edgeNote").hidden = !extreme;
  if (!extreme) return;
  const direction = x === 0 ? "upper" : "lower";
  const index = x === 0 ? 1 : 0;
  const one = side === direction ? ranges : intervals(n, x, level, direction);
  const both = side === "both" ? ranges : intervals(n, x, level, "both");
  document.querySelector("#extreme").textContent = pct(p);
  document.querySelector("#explain").textContent =
    `При уровне доверия ${level.toLocaleString("ru-RU", { maximumFractionDigits: 10 })}% сравниваем ${x === 0 ? "верхнюю" : "нижнюю"} границу. Противоположная граница равна ${pct(p)}.`;
  document.querySelector("#edge tbody").innerHTML = ranges
    .map(
      ({ name }, i) => `
 <tr>
  ${methodCell(name)}
  <td>${pct(one[i].bounds[index])}</td>
  <td>${pct(both[i].bounds[index])}</td>
 </tr>`,
    )
    .join("");
  document.querySelector("#edgeNote").textContent =
    (side !== "both" && side !== direction ? "Выбранная граница совпадает с долей успехов. " : "") +
    `При ${pct(p)} успехов сравните ${x === 0 ? "верхнюю" : "нижнюю"} границу в таблице под результатами.`;
}

function renderChart(p, ranges) {
  const bounds = ranges.flatMap((range) => range.bounds);
  const min = Math.min(p, ...bounds),
    max = Math.max(p, ...bounds);
  const step = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.25].find(
    (s) => max - min <= s * 5 + 1e-12,
  );
  const start = Math.min(Math.round(1 / step) - 1, Math.max(0, Math.floor(min / step + 1e-10)));
  const end = Math.max(start + 1, Math.min(Math.round(1 / step), Math.ceil(max / step - 1e-10)));
  const pos = (v) => (100 * (v / step - start)) / (end - start);
  let chart = "";
  for (let i = start; i <= end; i++) {
    chart += `<div class="tick" style="left:${pos(i * step)}%"><span>${pct(i * step)}</span></div>`;
  }
  ranges.forEach(({ name, bounds: [a, b] }) => {
    chart += `<div class="track" style="--c:${colors[name]}">
   <span class="method">${name}</span>
   <div class="bar" style="left:${pos(a)}%;width:${pos(b) - pos(a)}%"></div>
   <div class="point" style="left:${pos(p)}%"></div></div>`;
  });
  document.querySelector(".chart").innerHTML = chart;
}

function renderResults(params) {
  const { n, x, level, side } = params;
  const p = x / n;
  const ranges = intervals(n, x, level, side);
  document.querySelector("output").innerHTML = `Доля успехов
   <div class="row"><b>${pct(p)}</b><strong>${fmt(x)} из ${fmt(n)}</strong></div>
   <progress max="1" value="${p}" aria-label="Доля успехов"></progress>`;

  renderChart(p, ranges);
  renderTable(ranges);
  renderEdgeComparison(params, ranges);
}
