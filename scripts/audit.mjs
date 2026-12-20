import { berlin, phase, val, days } from "../src/core.mjs";
import programmes from "../data/programmes.json" with { type: "json" };
import sources from "../data/sources.json" with { type: "json" };
console.log("# Admissions audit · " + berlin() + " Berlin");
for (const p of programmes) {
  const missing = [
    "start",
    "end",
    "portal",
    "moi",
    "ielts",
    "fee",
    "tuition",
    "subject",
    "docs",
    "grade",
  ].filter((k) => !val(p, k));
  console.log(
    "- " +
      p.university +
      " / " +
      p.name +
      " — " +
      phase(p) +
      " · " +
      (val(p, "end") || "No confirmed cutoff") +
      " · incomplete fields " +
      missing.join(", "),
  );
}
console.log("## References older than 60 days");
for (const s of Object.values(sources))
  if (days(berlin().slice(0, 10), s.checked) > 60) console.log("- " + s.url);
