import { readFileSync, writeFileSync } from "node:fs";
const { scanned, issues } = JSON.parse(readFileSync("report.json"));
const clean = {};
for (const [k, v] of Object.entries(issues))
  clean[k] = {
    change: ["Source changed", "Baseline pending"].includes(v.change)
      ? v.change
      : "Manual link check required",
  };
writeFileSync("data/monitor.json", JSON.stringify({ scanned, issues: clean }));
