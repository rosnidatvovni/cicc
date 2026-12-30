"use strict";

function validateCounts(n, x) {
  if (!Number.isInteger(n) || n < 1 || n > 1000000)
    return "Размер выборки должен быть целым числом от 1 до 1 000 000.";
  if (!Number.isInteger(x) || x < 0 || x > n)
    return `Число успехов должно быть целым числом от 0 до ${n}.`;
  return "";
}

function readTable(text) {
  const lines = text.replace(/^\uFEFF/, "").split(/\r\n|\n|\r/);
  const headerIndex = lines.findIndex((line) => line.trim());
  if (headerIndex === -1) return { error: "Файл пуст." };

  const split = (line, separator) =>
    line.split(separator).map((cell) => cell.trim().replace(/^"([^"]*)"$/, "$1").trim());
  const names = ["Число успехов", "Размер выборки"];
  const separator = [";", ",", "\t"].find((candidate) => {
    const header = split(lines[headerIndex], candidate);
    return header.length === names.length && names.every((name) => header.includes(name));
  });
  if (!separator)
    return { error: "Нужны две колонки с заголовками «Число успехов» и «Размер выборки»." };

  const xIndex = split(lines[headerIndex], separator).indexOf(names[0]);
  const integer = (cell) => /^-?\d+$/.test(cell) ? Number(cell) : NaN;
  const rows = [];
  for (let i = headerIndex + 1; i < lines.length; i++) {
    if (!lines[i].trim() && !lines[i].includes(separator)) continue;
    const cells = split(lines[i], separator);
    const x = integer(cells[xIndex]);
    const n = integer(cells[1 - xIndex]);
    const error = cells.length === names.length
      ? validateCounts(n, x)
      : "В строке должно быть две ячейки.";
    rows.push({ line: i + 1, n, x, error });
  }
  return rows.length ? { rows } : { error: "Под заголовками нет строк с данными." };
}
