import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const input = process.argv[2];
if (!input || process.argv.length !== 3) {
  console.error(
    "Usage: node scripts/achievements-to-csv.mjs <input.json> > output.csv",
  );
  process.exit(1);
}
const rows = JSON.parse(readFileSync(input, "utf8"));
if (!Array.isArray(rows) || rows.length === 0) {
  throw new Error("Expected a nonempty JSON array.");
}
const fields = [
  "id",
  "displayName",
  "date",
  "category",
  "event",
  "result",
  "description",
  "sourceUrl",
];
const categories = new Set(["コンテスト", "ハッカソン", "育成プロジェクト"]);
const seen = new Set();
const quoteCsv = (value) => `"${value.replaceAll('"', '""')}"`;
const output = rows.map((row, i) => {
  const str = (key) => {
    const value = row?.[key];
    if (value == null) return "";
    if (typeof value !== "string")
      throw new Error(`Row ${i + 1}: ${key} is not text.`);
    return value.trim();
  };
  const day = str("date");
  const date = new Date(`${day}T00:00:00Z`);
  const category = str("category");
  const event = str("event");
  const displayName = str("work");
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(day) ||
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== day ||
    !event ||
    !displayName ||
    !categories.has(category)
  ) {
    throw new Error(
      `Row ${i + 1}: invalid date, category, event, or display name.`,
    );
  }
  const id = `ach-${createHash("sha256")
    .update(JSON.stringify([day, event, displayName]))
    .digest("hex")
    .slice(0, 20)}`;
  if (seen.has(id)) throw new Error(`Row ${i + 1}: duplicate submission.`);
  seen.add(id);
  const sourceUrl = str("url");
  if (sourceUrl) {
    const url = new URL(sourceUrl);
    if (url.protocol !== "https:" || url.username || url.password) {
      throw new Error(`Row ${i + 1}: use a public HTTPS source URL.`);
    }
  }
  return [
    id,
    displayName,
    `${day}T00:00:00+09:00`,
    category,
    event,
    str("result"),
    str("description"),
    sourceUrl,
  ]
    .map(quoteCsv)
    .join(",");
});
console.log([fields.join(","), ...output].join("\n"));
