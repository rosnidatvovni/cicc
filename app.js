"use strict";
const $ = (selector) => document.querySelector(selector);

function readParameters() {
  const n = $("#n").valueAsNumber,
    x = $("#x").valueAsNumber;
  const value = $("input:checked")?.value ?? $("#custom").value.trim().replace(",", ".");
  const level = /^\d*\.?\d+$/.test(value) ? Number(value) : NaN;
  const side = $("#side").value;
  return { n, x, level, side };
}

function validate({ n, x, level }) {
  if (!$("#n").validity.valid) return "Введите целый размер выборки от 1 до 1 000 000.";
  if (!$("#x").validity.valid || x > n) return `Число успехов должно быть целым, от 0 до ${n}.`;
  if (!(level >= 0.0001 && level <= 99.9999))
    return "Введите уровень доверия от 0,0001 до 99,9999%.";
  return "";
}

function render() {
  const params = readParameters();
  const error = validate(params);
  $("[role=alert]").textContent = error;
  $("[role=alert]").hidden = !error;
  $("#results").hidden = $("output").hidden = !!error;
  if (error) $("#edgeNote").hidden = true;
  else renderResults(params);
}

$("#help").onclick = () => $("dialog").showModal();
$("#close-help").onclick = () => $("dialog").close();

$("aside").addEventListener("input", ({ target }) => {
  if (target.id === "custom") {
    const preset = $("input:checked");
    if (preset) preset.checked = false;
  } else if (target.name === "level") $("#custom").value = "";
  render();
});

$("#reset").onclick = () => {
  $("#n").value = 20;
  $("#x").value = 16;
  $("#custom").value = "";
  $('[value="95"]').checked = true;
  $("#side").value = "both";
  render();
};

render();
