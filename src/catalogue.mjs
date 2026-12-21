import base from "../data/programmes.json" with { type: "json" };
import registry from "../data/sources.json" with { type: "json" };
import directory from "../data/institutions.json" with { type: "json" };
import listings from "../data/daad.json" with { type: "json" };
import reviewed from "../data/admissions.json" with { type: "json" };
import cities from "../data/cities.json" with { type: "json" };

export const directoryUrl =
  "https://www2.daad.de/deutschland/studienangebote/international-programmes/en/result/";
export const snapshot = "2026-12-21";
export const sources = { ...registry, ...reviewed.sources };
export const institutions = directory.map((item) => ({
  ...item,
  university: item.catalogueName || item.name,
}));

// Keep saved IDs and field-level university evidence when a listing overlaps.
const merged = new Map(base.map((p) => [p.id, p]));
for (const item of listings) {
  const { key, match, university, name, city, area } = item;
  const source = "daad-" + key;
  const id = match || source;
  const prior = merged.get(id);
  if (match && !prior) throw Error("Unknown programme " + match);
  const row = prior || {
    id,
    university,
    name,
    area,
    city,
    state: cities[city][0],
  };
  sources[source] = {
    title: "DAAD · " + row.university + " · " + row.name,
    url: item.url,
    checked: snapshot,
    manual: true,
  };
  const section = key.startsWith("w")
    ? "Overview and admission"
    : "Programme overview";
  const listing = (value, section, note = "") => ({
    value,
    source,
    section,
    status: "DAAD listing",
    note,
  });
  const fields = {
    daad: listing(source, section),
    season: listing(
      item.season,
      section,
      "General semester pattern. Confirm the specific year and applicant group with the university.",
    ),
  };
  if (!prior) {
    fields.website = fields.daad;
    fields.degree = listing(item.degree, "Degree");
    if (item.language)
      fields.language = listing(
        item.language,
        "Language of instruction",
        item.language.includes("&")
          ? "Check which modules or certificates require German."
          : item.language === "German"
            ? "Check the required German certificate."
            : "Check language evidence and any additional German requirements.",
      );
  }
  if (item.duration)
    fields.duration = listing(item.duration, "Standard study duration");
  if (item.schedule)
    fields.usual = listing(
      item.schedule,
      "Application periods",
      "Recurring winter schedule. Do not use this as a confirmed deadline for 2027.",
    );
  if (item.listedWindow)
    fields.listedWindow = listing(
      item.listedWindow,
      "Application periods",
      "DAAD publishes these dates. Confirm the current applicant category and any earlier document deadlines directly with the university.",
    );
  if (item.csEntry)
    fields.csEntry = listing(
      "CS background listed",
      "Academic admission requirements",
      "Computer science is listed as a possible prior field. Check additional coursework, grades, language evidence and other conditions.",
    );
  if (item.subject)
    fields.subject = listing(item.subject, "Academic admission requirements");
  if (item.englishLevel)
    fields.cefr = listing(item.englishLevel, "English language skills");
  if (item.listedIELTS)
    fields.listedIELTS = listing(
      item.listedIELTS,
      "English language skills",
      "Check the university’s latest overall score, band minima, test format and exemptions.",
    );
  merged.set(id, {
    ...row,
    fields: { ...fields, ...prior?.fields, ...reviewed.programmes[key] },
  });
}
// Existing subject evidence explicitly naming computer science as an entry route.
for (const id of [
  "brs-as",
  "tub-cse",
  "bonn-ai",
  "bonn-cy",
  "kon-ai",
  "fau-ai",
  "fau-ds",
  "fau-ce",
  "hil-se",
  "hil-da",
  "wei-cs",
  "ful-gsd",
  "tuda-19",
  "tuda-131",
  "sm-acs",
  "ros-csi",
  "man-ds",
  "kas-ai",
]) {
  const row = merged.get(id);
  const { subject } = row.fields;
  const csEntry = {
    ...subject,
    value: "CS background listed",
    note: subject.value,
  };
  merged.set(id, { ...row, fields: { ...row.fields, csEntry } });
}
export const programmes = Array.from(merged.values());
