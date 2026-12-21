import { useState } from "react";
import {
  Search,
  ExternalLink,
  Download,
  ChevronDown,
  ArrowUpRight,
} from "lucide-react";
import { directoryUrl, institutions } from "./catalogue.mjs";
import { P, S, type Program } from "./model";
import { val } from "./core.mjs";
import research from "../data/research.json";

export const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("ß", "ss")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const aliases = new Map(institutions.map((x) => [x.university, x.name]));
export function searchText(p: Program) {
  return normalize(
    [
      p.name,
      p.area,
      p.university,
      aliases.get(p.university),
      p.city,
      p.state,
      p.id,
      val(p, "degree"),
      val(p, "daad"),
    ].join(" "),
  );
}

const names = new Set([
  ...aliases.keys(),
  ...P.map((p) => p.university),
  ...research.map((p) => p.university),
]);
const rows = Array.from(names, (university) => {
  const name = aliases.get(university) || university;
  const programmes = P.filter((p) => p.university === university);
  const leads = research.filter((x) => x.university === university);
  const search = normalize(
    [
      name,
      university,
      ...programmes.map(searchText),
      ...leads.flatMap((l) => [l.title, l.state]),
    ].join(" "),
  );
  return {
    name,
    university,
    programmes,
    leads,
    search,
    indexed: aliases.has(university),
  };
}).sort((a, b) => a.name.localeCompare(b.name, "en"));
const withProgrammes = rows.filter((x) => x.programmes.length).length;

export default function Directory({
  show,
  csv,
}: {
  show: (p: Program) => void;
  csv: (rows: string[][]) => void;
}) {
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState("all");
  const words = normalize(query).split(/\s+/);
  const visible = rows.filter(
    (row) =>
      words.every((word) => row.search.includes(word)) &&
      (scope === "all" ||
        (scope === "daad" && row.indexed) ||
        (scope === "programmes" && row.programmes.length > 0) ||
        (scope === "missing" && !row.programmes.length)),
  );
  const count = visible.reduce((n, r) => n + r.programmes.length, 0);
  const exportRows = () =>
    csv([
      [
        "Institution",
        "In DAAD International Programmes index",
        "Programme",
        "Subject",
        "Degree",
        "Teaching language",
        "Intake pattern",
        "Winter 2027/28 status",
        "Deadline",
        "CS background listed",
        "DAAD",
        "Programme source",
      ],
      ...visible.flatMap((row) => {
        const first = [row.name, row.indexed ? "Yes" : "No"];
        if (!row.programmes.length)
          return [[...first, "No programme recorded", ...Array(9).fill("")]];
        return row.programmes.map((p) =>
          [
            ...first,
            p.name,
            p.area,
            val(p, "degree"),
            val(p, "language"),
            val(p, "season"),
            p.review || val(p, "warning")
              ? "Review required"
              : val(p, "intake") || "Unconfirmed",
            p.review || val(p, "warning") ? "" : val(p, "end"),
            val(p, "csEntry") ? "Yes" : "Check",
            S[val(p, "daad")]?.url,
            S[val(p, "website")]?.url,
          ].map((x) => String(x ?? "")),
        );
      }),
    ]);
  return (
    <section className="directory">
      <div className="pad">
        <h3>{withProgrammes} institutions with programme records</h3>
        <p>
          Includes all {institutions.length} providers in the DAAD International
          Programmes filter checked on 21 December 2026, plus additional
          institutions from the national degree directory and university
          research. The index includes research centres and non-degree
          providers. A missing programme means we haven’t documented a match
          here.
        </p>
        <div className="line wrap">
          <a href={directoryUrl} target="_blank" rel="noopener noreferrer">
            DAAD international directory <ExternalLink size={14} />
          </a>
          <a
            href="https://www.daad.de/en/studying-in-germany/universities/all-degree-programmes/"
            target="_blank"
            rel="noopener noreferrer"
          >
            All degree programmes <ExternalLink size={14} />
          </a>
        </div>
      </div>
      <div className="toolbar">
        <div className="search">
          <Search size={18} />
          <input
            aria-label="Search universities"
            placeholder="University, city or subject…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select
          aria-label="Directory coverage"
          value={scope}
          onChange={(e) => setScope(e.target.value)}
        >
          <option value="all">All institutions</option>
          <option value="daad">DAAD international index</option>
          <option value="programmes">With programmes</option>
          <option value="missing">No programme recorded</option>
        </select>
        <button className="btn" disabled={!visible.length} onClick={exportRows}>
          <Download /> Export CSV
        </button>
      </div>
      <div className="index-count" aria-live="polite">
        {visible.length} {visible.length === 1 ? "institution" : "institutions"}{" "}
        · {count} {count === 1 ? "programme record" : "programme records"}
      </div>
      {!visible.length && (
        <p className="pad">
          No results. Try a broader search or change the coverage filter.
        </p>
      )}
      {visible.map((row) => {
        const { name, university, programmes, leads } = row;
        const count = programmes.length;
        const subjects = [...new Set(programmes.map((p) => p.area))].sort();
        const confirmed = programmes.filter(
          (p) =>
            val(p, "intake") === "Confirmed" && !p.review && !val(p, "warning"),
        ).length;
        return (
          <details key={university}>
            <summary>
              <span>
                <strong>{name}</strong>
                <small>
                  {subjects.join(" · ") ||
                    (leads.length
                      ? "University links to review"
                      : "No programme recorded")}
                </small>
              </span>
              <span className={count ? "accent" : "muted"}>
                {count
                  ? count + (count === 1 ? " programme" : " programmes")
                  : "Details"}
                {confirmed > 0 && <small>{confirmed} winter confirmed</small>}
              </span>
              <ChevronDown size={16} />
            </summary>
            <div className="index-list">
              <small>
                {row.indexed
                  ? "DAAD international index"
                  : "Additional institution"}
                {name !== university && " · Listed here as " + university}
              </small>
              {programmes.map((p) => (
                <button key={p.id} className="event" onClick={() => show(p)}>
                  <span>
                    {p.name}
                    <small>
                      {val(p, "degree")} · {p.city} ·{" "}
                      {val(p, "language") || "Check teaching language"}
                    </small>
                  </span>
                  <ArrowUpRight size={16} />
                </button>
              ))}
              {leads.length > 0 && (
                <details>
                  <summary>{leads.length} university links to review</summary>
                  {leads.map((l) => (
                    <a
                      key={l.url}
                      href={l.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {l.title} <ExternalLink size={14} />
                    </a>
                  ))}
                </details>
              )}
              {!count && !leads.length && (
                <p>
                  Check the{" "}
                  <a
                    href={directoryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    DAAD institution filter
                  </a>{" "}
                  for current offers from {name}. The directory covers multiple
                  subjects, terms and degree levels.
                </p>
              )}
            </div>
          </details>
        );
      })}
    </section>
  );
}
