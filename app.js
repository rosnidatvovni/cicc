"use strict";
const $ = (selector) => document.querySelector(selector);
const fileInput = $("#data-file");
let table = null;

function readParameters() {
  const n = $("#n").valueAsNumber,
    x = $("#x").valueAsNumber;
  const value = $('input[name="level"]:checked')?.value ?? $("#custom").value.trim().replace(",", ".");
  const level = /^\d*\.?\d+$/.test(value) ? Number(value) : NaN;
  const side = $("#side").value;
  return { n, x, level, side };
}

function validateLevel(level) {
  if (!(level >= 0.0001 && level <= 99.9999))
    return "Введите уровень доверия от 0,0001 до 99,9999%.";
  return "";
}

function render() {
  const params = readParameters();
  const batch = table !== null;
  const empty = !batch && [$("#n"), $("#x")].every((input) =>
    input.value === "" && !input.validity.badInput,
  );
  const error = table?.error || (table?.loading ? "" : validateLevel(params.level)) ||
    (batch || empty ? "" : validateCounts(params.n, params.x));
  const showSingle = !batch && !empty && !error;
  const showBatch = batch && !error;

  document.querySelectorAll(".manual-input").forEach((label) => { label.hidden = batch; });
  $("#clear-file").hidden = !batch;
  $("[role=alert]").textContent = error;
  $("[role=alert]").hidden = !error;
  $("#results").hidden = $("output").hidden = !showSingle;
  $("#batch-results").hidden = !showBatch;
  if (!showSingle) $("#edgeNote").hidden = true;
  if (showSingle) renderResults(params);
  if (showBatch) renderBatchResults(table, params);
}

$("#help").onclick = () => $("dialog").showModal();
$("#close-help").onclick = () => $("dialog").close();

$("aside").addEventListener("input", ({ target }) => {
  if (target === fileInput) return;
  if (target.id === "custom") {
    const preset = $('input[name="level"]:checked');
    if (preset) preset.checked = false;
  } else if (target.name === "level") $("#custom").value = "";
  render();
});

fileInput.addEventListener("change", async () => {
  const [file] = fileInput.files;
  if (!file) {
    clearFile();
    return;
  }

  const pending = { loading: true };
  table = pending;
  render();
  let result;
  try {
    result = readTable(await file.text());
  } catch {
    result = { error: "Не удалось прочитать файл. Попробуйте загрузить его ещё раз." };
  }
  if (table !== pending) return;
  table = result;
  render();
});

function clearFile() {
  fileInput.value = "";
  table = null;
  $("#batch-results tbody").replaceChildren();
  render();
}

$("#clear-file").onclick = () => {
  clearFile();
  fileInput.focus();
};

$("#reset").onclick = () => {
  $("#n").value = "";
  $("#x").value = "";
  $("#custom").value = "";
  $('input[name="level"][value="95"]').checked = true;
  $("#side").value = "both";
  clearFile();
  $("#n").focus();
};

render();
