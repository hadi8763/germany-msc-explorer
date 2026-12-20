import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const read = (file) => JSON.parse(readFileSync("data/" + file + ".json"));
const progs = read("programmes"),
  src = read("sources"),
  leads = read("research");
function unique(list) {
  assert.equal(new Set(list).size, list.length, "Duplicate entry");
}
function checkUrl(s) {
  const u = new URL(s);
  assert(
    u.protocol === "https:" &&
      !u.username &&
      !u.password &&
      !u.hash.includes("javascript:") &&
      u.hostname.includes("."),
    s,
  );
}
function date(x) {
  assert.equal(new Date(x).toISOString().slice(0, 10), x);
}
unique(progs.map((p) => p.id));
unique(progs.map((p) => p.name + p.university));
unique(leads.map((l) => l.url));
leads.forEach((l) => checkUrl(l.url));
for (const s of Object.values(src)) {
  checkUrl(s.url);
  date(s.checked);
  assert(s.title);
}
for (const p of progs) {
  assert(
    p.name && p.area && p.state && p.university && p.id && p.fields.website,
  );
  const v = (k) => p.fields[k]?.value;
  for (const [k, f] of Object.entries(p.fields)) {
    assert(
      src[f.source] && f.section && f.status && f.value != null,
      p.name + " " + k,
    );
    if (
      [
        "portal",
        "website",
        "account",
        "form",
        "recognition",
        "instructions",
        "regulations",
        "handbook",
        "faq",
        "contact",
      ].includes(k)
    )
      assert(src[f.value]);
    if (["start", "end", "testDate", "secondOpen", "secondClose"].includes(k)) {
      date(f.value);
      assert.equal(f.status, "Winter 2027/28");
      assert(f.value >= "2026-01-01" && f.value < "2028-01-01");
    }
  }
  if (v("start") && v("end")) assert(v("start") <= v("end"));
  if (v("secondOpen"))
    assert(v("secondClose") >= v("secondOpen") && v("secondScope"));
  if (v("free") === "Yes")
    assert(v("fee") === "€0" && v("ua") === "No" && v("vpd") === "No");
  if (v("verified") === "Yes")
    for (const k of [
      "start",
      "end",
      "portal",
      "grade",
      "moi",
      "malaysia",
      "fee",
      "tuition",
      "docs",
      "subject",
      "language",
      "ects",
      "years",
      "kind",
      "ielts",
    ])
      assert(v(k), p.id + " missing " + k);
}
console.log(
  progs.length +
    " programme records, " +
    Object.keys(src).length +
    " references, " +
    leads.length +
    " leads. Structure and consistency OK.",
);
