import React, { useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  GraduationCap,
  Compass,
  Bookmark,
  ArrowUpRight,
  ArrowUpDown,
  Columns3,
  CalendarDays,
  Check,
  ChevronRight,
  FileCheck2,
  MapPinned,
  Search,
  SlidersHorizontal,
  BookOpen,
  Menu,
  Moon,
  Sun,
  Settings2,
  GitCompareArrows,
  Plus,
  UserRound,
  Landmark,
  ExternalLink,
  Library,
  Download,
  ShieldCheck,
  CheckCircle2,
  X,
  ClipboardList,
  Trash2,
  LayoutGrid,
  Table2,
  ArrowRight,
  CalendarClock,
  Snowflake,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  YAxis,
} from "recharts";
import {
  P,
  S,
  targetIntake,
  displayFact,
  labels,
  sections,
  links,
  initial,
  date,
  checks,
  filter,
  profileLabels,
  stages,
  fresh,
  parseBackup,
  flagged,
  issues,
  type Local,
  type Program,
  type Track,
  type Fact,
} from "./model";
import {
  berlin,
  val,
  phase,
  days,
  active,
  grade,
  feeTotal,
  check,
  ics,
} from "./core.mjs";
import research from "../data/research.json";
import statusFile from "../data/monitor.json";
import Skyline from "./Art";
import MapPane from "./Map";
import Directory, { normalize, searchText } from "./Directory";
import "./style.css";
const nav = [
  ["Explorer", Compass],
  ["Shortlist", Bookmark],
  ["Compare", GitCompareArrows],
  ["Deadlines", CalendarDays],
  ["Applications", ClipboardList],
  ["My profile", UserRound],
  ["Universities", Landmark],
  ["University map", MapPinned],
  ["Research queue", Library],
  ["Verification", ShieldCheck],
  ["Settings", Settings2],
] as const;
type Page = (typeof nav)[number][0];
const unique = (a: string[]) => [...new Set(a)].sort();
const key = "gradatlas-w27-v1";
let fault = false;
function read(): Local {
  try {
    const r = localStorage.getItem(key);
    return r ? parseBackup(r) : fresh();
  } catch {
    fault = true;
    return fresh();
  }
}
function save(filename: string, s: string, type = "application/json") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([s], { type }));
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
const csv = (rows: string[][]) =>
  save(
    "gradatlas.csv",
    "\ufeff" +
      rows
        .map((r) =>
          r
            .map(
              (i) =>
                '"' +
                (/^[\s]*[=+@-]/.test(i) ? "'" : "") +
                i.replaceAll('"', '""') +
                '"',
            )
            .join(","),
        )
        .join("\r\n"),
    "text/csv",
  );
const url = (k: string) => S[k]?.url;
const blank = "Unconfirmed";
function Link({ id, label }: { id: string; label?: string }) {
  return (
    <a href={url(id)} target="_blank" rel="noopener noreferrer">
      {label || S[id]?.title}
      <ArrowUpRight size={14} />
    </a>
  );
}
function Pill({ s }: { s: string }) {
  return (
    <span
      className={
        "pill " +
        (active(s) ||
        ["Accepted", "Meets", "Winter 2027/28", "Confirmed"].includes(s)
          ? "green"
          : /reject|closed|not accepted|review gap/i.test(s)
            ? "rose"
            : /review|restricted|conditional|today|check|conflict/.test(
                  s.toLowerCase(),
                )
              ? "orange"
              : s === "Upcoming" || s === "Standing rule"
                ? "blue"
                : "")
      }
    >
      {s}
    </span>
  );
}
function Dialog({
  close,
  children,
  side = false,
  title,
}: {
  close: () => void;
  children: React.ReactNode;
  side?: boolean;
  title: string;
}) {
  const d = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = d.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={d}
      className={side ? "drawer" : ""}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === d.current) close();
      }}
    >
      <div className="inside">
        <header className="between">
          <strong>{title}</strong>
          <button aria-label="Close" onClick={close}>
            <X />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
function Evidence({ f }: { f: Fact }) {
  const src = S[f.source];
  return (
    <div className="evidence">
      <div className="line">
        <Pill s={f.status} />
        {flagged(f) && <Pill s="Review required" />}
      </div>
      <p>{f.note || "See the section below for the published rule."}</p>
      <small>
        {f.section} · Checked {date(src.checked)}
      </small>
      <Link id={f.source} />
      <small>
        Publication date unconfirmed.{" "}
        {f.status === "Standing rule" ? "Recheck for 2027/28." : ""}
      </small>
    </div>
  );
}
function DetailRow({
  k,
  p,
  expand = false,
}: {
  k: string;
  p: Program;
  expand?: boolean;
}) {
  const f = p.fields[k],
    v = String(f?.value ?? "");
  if (!f)
    return (
      <div className="fact">
        <span>{labels[k]}</span>
        <small>{blank}</small>
      </div>
    );
  return (
    <details className="fact" open={expand || undefined}>
      <summary>
        <span>{labels[k]}</span>
        <b>
          {links.includes(k) ? (
            <Link id={v} label="Open link" />
          ) : (
            displayFact(f)
          )}
        </b>
        <FileCheck2 aria-label="View evidence" size={15} />
      </summary>
      <Evidence f={f} />
    </details>
  );
}
function Emblem({ p }: { p: Program }) {
  return (
    <span
      className={
        "emblem c" +
        ([...p.university].reduce((n, c) => n + c.charCodeAt(0), 0) % 6)
      }
    >
      <Landmark size={20} />
    </span>
  );
}

function preset(): string[] {
  const cs = ["CS background listed", "English track"];
  if (location.hash === "#WinterCS") return [...cs, "Winter confirmed"];
  if (location.hash === "#EnglishCS") return cs;
  return [];
}
function where(): Page {
  return (
    nav.find(([n]) => encodeURIComponent(n) === location.hash.slice(1))?.[0] ||
    "Explorer"
  );
}
function App() {
  const [page, setPage] = useState<Page>(where),
    [db, setDb] = useState<Local>(read),
    [warning, setWarning] = useState(fault),
    [dark, setDark] = useState(false),
    [clock, setClock] = useState(berlin()),
    [mobile, setMobile] = useState(false),
    [sel, setSel] = useState<Program>(),
    [tab, setTab] = useState("Requirements"),
    [modal, setModal] = useState(""),
    [query, setQuery] = useState(""),
    [chosen, setChosen] = useState<string[]>(preset),
    [area, setArea] = useState(""),
    [university, setUniversity] = useState(""),
    [region, setRegion] = useState(""),
    [sort, setSort] = useState(""),
    [grid, setGrid] = useState(false),
    [cols, setCols] = useState(initial),
    [limit, setLimit] = useState(30),
    [msg, setMsg] = useState(""),
    [newdoc, setNewdoc] = useState(""),
    [savedOnly, setSavedOnly] = useState(false),
    [board, setBoard] = useState(false);
  useEffect(() => {
    let tick = setInterval(() => setClock(berlin()), 25000);
    function change() {
      setPage(where());
      reset();
      setChosen(preset());
      setSel(undefined);
      setMobile(false);
      setModal("");
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", change);
    return () => {
      clearInterval(tick);
      window.removeEventListener("hashchange", change);
    };
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);
  useEffect(() => {
    if (!fault)
      try {
        localStorage.setItem(key, JSON.stringify(db));
      } catch {
        setWarning(true);
      }
  }, [db]);
  useEffect(() => {
    if (!msg) return;
    const timer = setTimeout(() => setMsg(""), 3200);
    return () => clearTimeout(timer);
  }, [msg]);
  const g = db.profile,
    rec = (p: Program): Track => db.records[p.id] || {},
    saved = P.filter((p) => rec(p).saved),
    compare = P.filter((p) => rec(p).compare),
    tracked = P.filter((p) => rec(p).stage),
    budget = feeTotal(tracked);
  const update = (p: Program, edits: Track) =>
    setDb((old) => ({
      ...old,
      records: { ...old.records, [p.id]: { ...old.records[p.id], ...edits } },
    }));
  const saveP = (p: Program) => update(p, { saved: !rec(p).saved });
  const comp = (p: Program) => {
    if (!rec(p).compare && compare.length >= 5) {
      alert("You can compare up to five programmes.");
      return;
    }
    update(p, { compare: !rec(p).compare });
  };
  function reset() {
    setQuery("");
    setArea("");
    setUniversity("");
    setRegion("");
    setChosen([]);
    setLimit(30);
    setSort("");
    setSavedOnly(false);
  }
  function go(n: Page) {
    reset();
    setMobile(false);
    setSel(undefined);
    setModal("");
    setPage(n);
    location.hash = n;
    window.scrollTo(0, 0);
  }
  function show(p: Program, t = "Requirements") {
    setSel(p);
    setTab(t);
    setNewdoc("");
  }
  const toggle = (k: string) =>
    setChosen(
      chosen.includes(k) ? chosen.filter((x) => x !== k) : [...chosen, k],
    );
  const result = (p: Program, k: string) => filter(p, k, g, clock);
  const list =
    page === "Shortlist" ? saved : page === "Applications" ? tracked : P;
  const words = normalize(query).split(/\s+/);
  const match = (s: string) => {
    const haystack = normalize(s);
    return words.every((word) => haystack.includes(word));
  };
  const token = query.trim().toLowerCase();
  const exact =
    token && P.find((p) => p.id === token || val(p, "daad") === token);
  const rows = list.filter(
    (p) =>
      (exact ? p.id === exact.id : match(searchText(p))) &&
      (!university || p.university === university) &&
      (!area || area === p.area) &&
      (!region || p.state === region) &&
      chosen.every((k) => result(p, k)),
  );
  const d = clock.slice(0, 10);
  const value = (p: Program, k: string): string => {
    const w = val(p, k),
      state = phase(p, clock),
      end = val(p, "end");
    if (k === "num") return String(P.indexOf(p) + 1);
    if (k === "targetIntake") return targetIntake;
    if (k === "status") return state;
    if (k === "nonEU")
      return end &&
        /non-EU|non-EEA|foreign degree|all applicants|international/i.test(
          val(p, "scope"),
        )
        ? date(end)
        : blank;
    if (k === "remaining")
      return end && state !== "Review required" ? String(days(end, d)) : "—";
    if (k === "verification")
      return p.review || val(p, "warning")
        ? "Review required"
        : val(p, "verified") === "Yes"
          ? "Fully verified"
          : "Partial";
    if (k === "eligibility") {
      const result = check(p, g);
      return !result.length || result.every((r: any) => r.status === "Check")
        ? "Check profile"
        : result.some((r: any) => r.status === "Review gap")
          ? "Review gaps"
          : "Manual check";
    }
    if (k === "stage" || k === "notes") return rec(p)[k] || "—";
    if (k === "checked") return date(S[p.fields.website.source].checked);
    if (k === "evidence") return S[p.fields.website.source].url;
    if (k in p) return String(p[k as keyof Program]);
    if (w == null) return blank;
    return links.includes(k) ? url(w) : displayFact(p.fields[k]);
  };
  if (sort) {
    const k = sort.replace("-", ""),
      cmp = (p: Program) =>
        k === "fee" || k === "tuition"
          ? parseFloat(String(val(p, k) || "").replace(/[,€]/g, "")) ||
            (val(p, k) === "€0" ? 0 : Infinity)
          : (val(p, k) ?? value(p, k));
    rows.sort((a, b) => {
      const x = cmp(a),
        y = cmp(b);
      if (x === blank || x === Infinity) return 1;
      if (y === blank || y === Infinity) return -1;
      return (
        (sort.startsWith("-") ? -1 : 1) *
        String(x).localeCompare(String(y), "en", { numeric: true })
      );
    });
  }
  const leads = research.filter(
    (q) =>
      match(q.university + " " + q.title + " " + q.state) &&
      (!region || q.state === region),
  );
  const todayEvents = P.flatMap((p) => [
    ...["testDate", "start", "end"].map((k) => ({
      p,
      date: val(p, k),
      title: labels[k],
      k,
    })),
    { p, date: rec(p).follow, title: rec(p).task || "Follow up", k: "follow" },
  ])
    .filter(
      (e) =>
        e.date && (!savedOnly || saved.includes(e.p) || tracked.includes(e.p)),
    )
    .sort((a, b) => a.date.localeCompare(b.date));
  const upcoming = todayEvents.filter(
    (e) => e.date >= d && !e.p.review && !val(e.p, "warning"),
  );
  const urgent = upcoming[0];
  const stats: [string, string, typeof BookOpen][] = [
    ["Programmes", "", BookOpen],
    ["Open now", "Open now", CheckCircle2],
    ["MOI accepted", "MOI accepted", FileCheck2],
    ["Tuition-free", "Tuition-free", GraduationCap],
  ];
  const curr = sel ? rec(sel) : {},
    docs: string[] = sel
      ? [
          ...new Set<string>([
            ...(val(sel, "docs") || "").split("|").filter(Boolean),
            ...(curr.extra || []),
          ]),
        ]
      : [];
  const menu = (
    <>
      <div className="logo">
        <span>
          <GraduationCap size={25} />
        </span>
        GradAtlas
      </div>
      {nav.map(([n, Icon], i) => (
        <React.Fragment key={n}>
          {[0, 3, 6].includes(i) && (
            <h6>
              {i === 0 ? "Discover" : i === 3 ? "Workspace" : "Resources"}
            </h6>
          )}
          <button
            className={"navitem " + (page === n ? "on" : "")}
            onClick={() => go(n)}
          >
            <Icon size={18} />
            {n}
            {[1, 2, 4].includes(i) && (
              <small>
                {i === 1
                  ? saved.length
                  : i === 2
                    ? compare.length
                    : tracked.length}
              </small>
            )}
          </button>
        </React.Fragment>
      ))}
      <div className="spacer" />
      <div className="asidefoot">
        <ShieldCheck />
        <div>
          <strong>Source checks</strong>
          <small>21 Dec 2026</small>
        </div>
      </div>
    </>
  );
  const search = (
    <div className="search">
      <Search size={18} />
      <input
        aria-label="Search programmes"
        placeholder="Search programmes, universities, cities…"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setLimit(30);
        }}
      />
      {query && (
        <button onClick={() => setQuery("")}>
          <X size={14} />
        </button>
      )}
    </div>
  );
  const regionChoice = (
    <select
      aria-label="Federal state"
      value={region}
      onChange={(e) => setRegion(e.target.value)}
    >
      <option value="">All federal states</option>
      {unique([...P, ...research].map((p) => p.state)).map((a) => (
        <option key={a}>{a}</option>
      ))}
    </select>
  );
  const exportColumns = [
    ...new Set([
      "university",
      ...cols,
      "area",
      "degree",
      "language",
      "season",
      "targetIntake",
      "intake",
      "scope",
      "start",
      "end",
      "usual",
      "listedWindow",
      "csEntry",
      "subject",
      "listedIELTS",
      "daad",
      "evidence",
    ]),
  ];
  const filters = (
    <>
      <div className="toolbar">
        {search}
        <button className="btn" onClick={() => setModal("Filters")}>
          <SlidersHorizontal />
          Filters{" "}
          {chosen.length +
            Number(!!university) +
            (!!area ? 1 : 0) +
            (!!region ? 1 : 0) || ""}
        </button>
        {page !== "University map" && (
          <>
            <button className="btn" onClick={() => setModal("Columns")}>
              <Columns3 />
              Columns
            </button>
            <button
              className="btn square"
              title="Export CSV"
              aria-label="Export CSV"
              onClick={() =>
                csv([
                  exportColumns.map((k) => labels[k]),
                  ...rows.map((p) => exportColumns.map((k) => value(p, k))),
                ])
              }
            >
              <Download />
            </button>
          </>
        )}
      </div>
      <div className="chips">
        {unique([
          "Winter confirmed",
          "CS background listed",
          "DAAD listings",
          "English track",
          "MOI accepted",
          "Free application",
          "180 ECTS",
          ...chosen,
        ]).map((k) => (
          <button
            key={k}
            className={chosen.includes(k) ? "chosen" : ""}
            aria-pressed={chosen.includes(k)}
            onClick={() => toggle(k)}
          >
            {chosen.includes(k) && <Check size={13} />}
            {k}
          </button>
        ))}
        {chosen.length || query || area || region || university ? (
          <button className="link" onClick={reset}>
            Clear all
          </button>
        ) : null}
      </div>
    </>
  );
  const empty = (
    <div className="empty">
      <Library size={28} />
      <h3>
        {page === "Shortlist" && !saved.length
          ? "Your shortlist is empty"
          : "No results for this selection"}
      </h3>
      <p>
        {page === "Shortlist" && !saved.length
          ? "Bookmark a programme in Explorer to keep it here."
          : "Strict filters exclude uncertain data. Remove a filter or try Potential matches."}
      </p>
      <button className="btn" onClick={() => go("Explorer")}>
        View all programmes
      </button>
    </div>
  );
  const bookmark = (p: Program) => (
    <button
      aria-label={"Save " + p.name}
      className={rec(p).saved ? "accent" : ""}
      aria-pressed={!!rec(p).saved}
      onClick={() => saveP(p)}
    >
      <Bookmark size={18} fill={rec(p).saved ? "currentColor" : "none"} />
    </button>
  );
  const entry = (p: Program) => (
    <button className="prog" onClick={() => show(p)}>
      <Emblem p={p} />
      <span>
        <strong>{p.name}</strong>
        <small>
          {p.university} · {val(p, "degree") || "Check degree"} ·{" "}
          {val(p, "language") || "Check language"}
        </small>
        {val(p, "csEntry") && (
          <small className="cs-route">CS background listed</small>
        )}
      </span>
    </button>
  );
  const cell = (p: Program, k: string) => {
    const t = value(p, k),
      f = p.fields[k],
      s = phase(p, clock);
    if (k === "name") return entry(p);
    if (k === "end")
      return (
        <button className="datecell" onClick={() => show(p)}>
          {t === blank
            ? val(p, "testDate")
              ? "Exam registration"
              : val(p, "listedWindow")
                ? "Check DAAD dates"
                : val(p, "usual")
                  ? "Standing dates"
                  : "Unconfirmed"
            : t}
          <small
            className={active(s) ? "accent" : s === "Upcoming" ? "soon" : ""}
          >
            {val(p, "testDate")
              ? date(val(p, "testDate"))
              : s === "Unconfirmed" && val(p, "season")
                ? "DAAD · " + val(p, "season")
                : s}
          </small>
        </button>
      );
    if (k === "ielts" && !f && val(p, "listedIELTS"))
      return (
        <button className="datum" onClick={() => show(p)}>
          {val(p, "listedIELTS")} · DAAD
        </button>
      );
    if (k === "evidence" || (links.includes(k) && f))
      return (
        <Link
          id={k === "evidence" ? p.fields.website.source : String(f.value)}
          label="View"
        />
      );
    if (k === "moi" || k === "status")
      return (
        <button onClick={() => show(p)}>
          <Pill s={t === blank ? "Unclear" : t} />
        </button>
      );
    if (k === "eligibility" || k === "notes" || k === "stage")
      return (
        <button
          className="link"
          onClick={() =>
            show(p, k === "eligibility" ? "Profile check" : "My application")
          }
        >
          {t}
        </button>
      );
    return (
      <button className="datum" onClick={() => show(p)}>
        {t === blank ? "—" : t}
      </button>
    );
  };
  const campusCount = unique(rows.map((p) => p.university)).length;
  const table = !rows.length ? (
    empty
  ) : (
    <>
      <div className="between resultbar">
        <div>
          <b>
            {rows.length} {rows.length === 1 ? "programme" : "programmes"}
          </b>
          <span>
            {" "}
            · {campusCount} {campusCount === 1 ? "university" : "universities"}
          </span>
        </div>
        <div className="line">
          <select
            aria-label="Sort results"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="">Default order</option>
            {unique([
              ...cols,
              "university",
              "name",
              "end",
              "start",
              "fee",
              "tuition",
            ]).flatMap((k) => [
              <option key={k} value={k}>
                {labels[k]} ↑
              </option>,
              <option key={"-" + k} value={"-" + k}>
                {labels[k]} ↓
              </option>,
            ])}
          </select>
          <button aria-label="Toggle layout" onClick={() => setGrid(!grid)}>
            {grid ? <Table2 /> : <LayoutGrid />}
          </button>
        </div>
      </div>
      <div className={"scroll " + (grid ? "hide" : "desktop")}>
        <table>
          <thead>
            <tr>
              <th>
                <Bookmark size={15} />
              </th>
              {cols.map((k) => (
                <th key={k}>
                  <button onClick={() => setSort(sort === k ? "-" + k : k)}>
                    {labels[k]}
                    <ArrowUpDown size={12} />
                  </button>
                </th>
              ))}
              <th>Compare</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, limit).map((p) => (
              <tr key={p.id}>
                <td>{bookmark(p)}</td>
                {cols.map((k) => (
                  <td key={k}>{cell(p, k)}</td>
                ))}
                <td>
                  <input
                    aria-label={"Compare " + p.name}
                    type="checkbox"
                    checked={!!rec(p).compare}
                    onChange={() => comp(p)}
                  />
                </td>
                <td>
                  <button
                    aria-label={"Details " + p.name}
                    onClick={() => show(p)}
                  >
                    <ChevronRight size={17} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className={"cardgrid " + (grid ? "" : "mob")}>
        {rows.slice(0, limit).map((p) => (
          <article key={p.id}>
            <div className="between">
              {entry(p)}
              {bookmark(p)}
            </div>
            {cols
              .filter((k) => k !== "name")
              .map((k) => (
                <div className="between" key={k}>
                  <small>{labels[k]}</small>
                  {cell(p, k)}
                </div>
              ))}
            <button className="btn" onClick={() => comp(p)}>
              {rec(p).compare ? "Remove from comparison" : "Compare"}
            </button>
          </article>
        ))}
      </div>
      {rows.length > limit && (
        <button className="btn m-4" onClick={() => setLimit(limit + 30)}>
          Load more
        </button>
      )}
    </>
  );
  const explorer = ["Explorer", "Shortlist", "University map"].includes(page);
  const titles: Record<Page, string> = {
    Explorer: "Programme explorer",
    Applications: "My applications",
    Shortlist: "My shortlist",
    Universities: "University directory",
    "Research queue": "Research queue",
    Compare: "Compare programmes",
    Deadlines: "Deadlines",
    "My profile": "Academic profile",
    "University map": "University map",
    Verification: "Source verification",
    Settings: "Settings & backups",
  };
  const change = (x: Track) => sel && update(sel, x);
  const review = (p: Program) => p.review || !!val(p, "warning");
  return (
    <>
      <aside>{menu}</aside>
      <main>
        <header className="top">
          <button
            className="mobile"
            aria-label="Menu"
            onClick={() => setMobile(true)}
          >
            <Menu />
          </button>
          <span className="flag" />
          <strong>Germany</strong>
          <ChevronRight size={14} />
          <span className="crumb">Master’s admissions</span>
          <div className="spacer" />
          <div className="season">
            <Snowflake size={16} />
            <span>
              {targetIntake}
              <span className="desktop"> intake</span>
            </span>
          </div>
          <button aria-label="Theme" onClick={() => setDark(!dark)}>
            {dark ? <Sun /> : <Moon />}
          </button>
          <button
            aria-label="My profile"
            className="avatar"
            onClick={() => go("My profile")}
          >
            <UserRound size={18} />
          </button>
        </header>
        <div className="content">
          {warning && (
            <p className="notice">
              Browser storage is unavailable or unreadable. Export a backup
              before closing.
            </p>
          )}
          {page === "Explorer" ? (
            <>
              <div className="hero">
                <Skyline />
                <div className="heroText">
                  <div className="eyebrow">
                    <span /> GERMANY MSc EXPLORER
                  </div>
                  <h1>{titles[page]}</h1>
                  <p>
                    Explore computer science and related master’s degrees{" "}
                    <br className="desktop" />
                    for applicants with a non-EU degree.
                  </p>
                </div>
              </div>
              <div className="stats">
                {stats.map(([n, k, I], i) => (
                  <button
                    key={n}
                    className={
                      k && chosen.includes(k) ? "stat selected" : "stat"
                    }
                    onClick={() => {
                      reset();
                      if (k) setChosen([k]);
                    }}
                  >
                    <span className={"icon i" + i}>
                      <I size={21} />
                    </span>
                    <div>
                      <b>
                        {k ? P.filter((p) => result(p, k)).length : P.length}
                      </b>
                      <small>{n}</small>
                    </div>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <h1>{titles[page]}</h1>
          )}
          {urgent && page === "Explorer" && days(urgent.date, d) <= 14 && (
            <button className="notice" onClick={() => show(urgent.p)}>
              <CalendarClock size={18} />
              <span>
                <b>{date(urgent.date)}</b> · {urgent.title} · {urgent.p.name},{" "}
                {urgent.p.university}
              </span>
              <ArrowRight size={16} />
            </button>
          )}
          {explorer && (
            <>
              <section>
                {filters}
                {page === "Explorer" && (
                  <div className="directory-link">
                    <button className="link" onClick={() => go("Universities")}>
                      <Landmark size={16} /> University directory{" "}
                      <ArrowRight size={15} />
                    </button>
                    <a
                      href="#WinterCS"
                      onClick={() => {
                        reset();
                        setChosen([
                          "CS background listed",
                          "English track",
                          "Winter confirmed",
                        ]);
                      }}
                    >
                      Confirmed winter options for CS graduates
                    </a>
                    <span>
                      {chosen.includes("CS background listed")
                        ? "A CS degree is listed as one route. Check credits, grades and language proof."
                        : "DAAD lists general intakes. Winter confirmed uses university notices for 2027/28."}
                    </span>
                  </div>
                )}
                {page === "University map" ? (
                  <>
                    <p className="pad">
                      Approximate city centres. Zoom to separate nearby
                      universities. Tiles require internet.
                    </p>
                    <MapPane rows={rows} show={show} />
                  </>
                ) : (
                  table
                )}
              </section>
              <div className="hint">
                — means unconfirmed. All records are partial. MOI means medium
                of instruction. Acceptance can depend on document wording and
                country. Open a row for evidence.
              </div>
            </>
          )}
          {page === "Compare" &&
            (!compare.length ? (
              <section>{empty}</section>
            ) : (
              <section className="scroll">
                <table className="comparison">
                  <thead>
                    <tr>
                      <th>Requirement</th>
                      {compare.map((p) => (
                        <th key={p.id}>
                          {entry(p)}
                          <button className="link" onClick={() => comp(p)}>
                            Remove
                          </button>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      "status",
                      "area",
                      "city",
                      ...Object.values(sections).flat(),
                    ]
                      .filter(
                        (k) =>
                          k === "status" ||
                          k === "area" ||
                          k === "city" ||
                          compare.some((p) => val(p, k) != null),
                      )
                      .map((k) => (
                        <tr key={k}>
                          <th>{labels[k]}</th>
                          {compare.map((p) => (
                            <td key={p.id}>{cell(p, k)}</td>
                          ))}
                        </tr>
                      ))}
                  </tbody>
                </table>
                <button
                  className="btn m-4"
                  onClick={() =>
                    csv([
                      [
                        "Field",
                        ...compare.map((p) => p.name + " · " + p.university),
                      ],
                      ...Object.keys(labels).map((k) => [
                        labels[k],
                        ...compare.map((p) => value(p, k)),
                      ]),
                    ])
                  }
                >
                  Export comparison
                </button>
              </section>
            ))}
          {page === "Deadlines" && (
            <section className="pad">
              <div className="between wrap">
                <div>
                  <h3>{targetIntake} intake · Berlin time</h3>
                  <p>
                    Dates for applicants with a non-EU degree and your personal
                    follow-ups. See programme details for other applicant
                    groups.
                  </p>
                </div>
                <button
                  className="btn primary"
                  disabled={!upcoming.length}
                  onClick={() =>
                    save(
                      "Winter-2027.ics",
                      ics(
                        upcoming.map((e) => [
                          e.date,
                          [
                            e.title,
                            e.p.name,
                            e.p.university,
                            targetIntake,
                          ].join(" · "),
                          e.p.id + e.k,
                        ]),
                      ),
                      "text/calendar",
                    )
                  }
                >
                  Export upcoming <Download />
                </button>
              </div>
              <label className="line my-4">
                <input
                  type="checkbox"
                  checked={savedOnly}
                  onChange={() => setSavedOnly(!savedOnly)}
                />{" "}
                Only saved and tracked programmes
              </label>
              <small>
                Calendar entries are all-day reminders with a seven-day alert.
                Review flags are excluded from export. Check the exact cutoff
                with the university.
              </small>
              {todayEvents.map(({ p, title, date: when, k }) => (
                <button
                  key={p.id + k}
                  className="event"
                  onClick={() =>
                    show(p, k === "follow" ? "My application" : "Requirements")
                  }
                >
                  <b>{date(when)}</b>
                  <span>
                    <strong>
                      {title} · {p.name}
                    </strong>
                    <small>{p.university}</small>
                  </span>
                  <Pill
                    s={
                      review(p)
                        ? "Review required"
                        : when < d
                          ? "Past"
                          : when === d
                            ? "Today"
                            : days(when, d) + " days"
                    }
                  />
                </button>
              ))}
              {!todayEvents.length && <p>No dated items in this selection.</p>}
            </section>
          )}
          {page === "Applications" && (
            <>
              <section className="pad between wrap">
                <div>
                  <h3>
                    {tracked.length} tracked · €{budget.total} in listed charges
                  </h3>
                  <p>
                    {budget.unknown} without confirmed fees. Shared uni-assist
                    rates counted once per intake. Excludes tuition, waivers and
                    unlisted costs.
                  </p>
                </div>
                <button className="btn" onClick={() => setBoard(!board)}>
                  {board ? "List view" : "Group by stage"}
                </button>
                <button className="btn primary" onClick={() => go("Explorer")}>
                  <Plus />
                  Add programme
                </button>
              </section>
              {!tracked.length ? (
                <section className="pad">
                  Open a programme and choose Track application to start your
                  list.
                </section>
              ) : (
                <section className="pad">
                  {[...tracked]
                    .sort((a, b) =>
                      board
                        ? stages.indexOf(rec(a).stage!) -
                          stages.indexOf(rec(b).stage!)
                        : 0,
                    )
                    .map((p) => (
                      <div
                        key={p.id}
                        className="between wrap border-b border-slate-200 py-4"
                      >
                        {entry(p)}
                        <select
                          aria-label="Stage"
                          value={rec(p).stage}
                          onChange={(e) => update(p, { stage: e.target.value })}
                        >
                          {stages.map((s) => (
                            <option key={s}>{s}</option>
                          ))}
                        </select>
                        <button
                          className="btn"
                          onClick={() => show(p, "My application")}
                        >
                          Manage <ChevronRight />
                        </button>
                        <small className="w-full">
                          {rec(p).follow} {rec(p).task}
                        </small>
                      </div>
                    ))}
                </section>
              )}
            </>
          )}
          {page === "My profile" && (
            <section className="pad">
              <h3>Private to this browser</h3>
              <p>
                Use your transcript and grading policy. A credit estimate is not
                official recognition. Use each programme’s own grouping rules. A
                statistics module may sit within maths for one university and
                separately for another. Enter the combined total without
                counting anything twice. This catalogue covers non-EU candidates
                with foreign degrees. Other profiles need a separate admissions
                check.
              </p>
              <div className="formgrid">
                {Object.entries(profileLabels).map(([k, n]) => (
                  <label key={k}>
                    {n}
                    {k === "moi" ? (
                      <select
                        value={g[k] || ""}
                        onChange={(e) =>
                          setDb({
                            ...db,
                            profile: { ...g, [k]: e.target.value },
                          })
                        }
                      >
                        <option value="">Unknown</option>
                        <option>Yes</option>
                        <option>No</option>
                      </select>
                    ) : (
                      <input
                        value={g[k] || ""}
                        type={
                          [
                            "nationality",
                            "country",
                            "university",
                            "degree",
                          ].includes(k)
                            ? "text"
                            : "number"
                        }
                        step="any"
                        min="0"
                        onChange={(e) =>
                          setDb({
                            ...db,
                            profile: { ...g, [k]: e.target.value },
                          })
                        }
                      />
                    )}
                  </label>
                ))}
              </div>
              <h3>
                German grade estimate ·{" "}
                {grade(g)?.toFixed(2) || "Enter your CGPA and grade limits"}
              </h3>
              <p>
                Modified Bavarian formula, 1 + 3 × (maximum − CGPA) / (maximum −
                pass mark). Universities determine the final conversion. Open
                Profile check on any programme to compare entered values.
              </p>
              <button className="btn" onClick={() => go("Settings")}>
                Import profile or back up data
              </button>
            </section>
          )}
          {page === "Universities" && <Directory show={show} csv={csv} />}
          {page === "Research queue" && (
            <section className="pad">
              <h3>{leads.length} official-site leads</h3>
              <p>
                These page titles are research leads. Degree level, winter
                availability, language and applicant conditions still need
                review. German-taught programmes may appear here. Leads never
                enter eligibility or fee filters.
              </p>
              <div className="line wrap mb-5">
                {search}
                {regionChoice}
              </div>
              {leads.slice(0, limit).map((q) => (
                <a
                  key={q.url}
                  className="event"
                  href={q.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>
                    <strong>{q.title}</strong>
                    <small>
                      {q.university} · {q.state}
                    </small>
                  </span>
                  <ExternalLink />
                </a>
              ))}
              {limit < leads.length && (
                <button
                  className="btn m-4"
                  onClick={() => setLimit(limit + 40)}
                >
                  More leads
                </button>
              )}
            </section>
          )}
          {page === "Verification" && (
            <>
              <section className="pad">
                <h3>Research coverage</h3>
                <p>
                  {unique([...P, ...research].map((p) => p.university)).length}{" "}
                  institutions across{" "}
                  {unique([...P, ...research].map((p) => p.state)).length}{" "}
                  states including leads.{" "}
                  {unique(P.map((p) => p.university)).length} institutions have
                  programme records.{" "}
                  {P.filter((p) => !result(p, "Fully verified")).length} partial
                  records, {P.filter((p) => result(p, "Fully verified")).length}{" "}
                  fully verified. {research.length} additional links await
                  assessment.
                </p>
                <div style={{ height: 204 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      layout="vertical"
                      data={[
                        "Winter confirmed",
                        "Open now",
                        "MOI accepted",
                        "Known IELTS",
                        "Review required",
                      ].map((name) => ({
                        name,
                        total: P.filter((p) => result(p, name)).length,
                      }))}
                    >
                      <XAxis
                        type="number"
                        allowDecimals={false}
                        fontSize={12}
                      />
                      <YAxis
                        type="category"
                        dataKey="name"
                        width={120}
                        fontSize={12}
                      />
                      <Tooltip />
                      <Bar
                        dataKey="total"
                        fill="#168274"
                        radius={5}
                        barSize={16}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <h3>DAAD coverage</h3>
                <p>
                  {P.filter((p) => val(p, "daad")).length} programmes link to
                  DAAD. The{" "}
                  <button
                    className="link inline-flex"
                    onClick={() => go("Universities")}
                  >
                    university directory
                  </button>{" "}
                  includes the full International Programmes institution filter
                  from the 2026/27 edition. The subject list focuses on
                  computing and related degrees. It is incomplete for 2027/28.
                  DAAD dates and scores are shown separately from university
                  checks. Only university-backed deadlines enter the calendar.
                </p>
                <h3>Semester intakes and deadlines</h3>
                <p>
                  German universities generally offer winter and summer
                  semesters. Some programmes only admit students in winter. This
                  catalogue covers the {targetIntake} intake. Application dates
                  can vary by applicant group or application route within the
                  same semester.
                </p>
                <h3>How to read these records</h3>
                <p>
                  Intake confirmation applies only to the dated notice. Standing
                  rules come from the general programme pages. A blank field
                  means the evidence collected here is insufficient. General MOI
                  acceptance does not establish country-specific acceptance.
                  Best options requires complete verification, including
                  country-specific proof. Every record still needs some
                  verification.
                </p>
                <p>
                  Admissions research checked on 21 December 2026. Last
                  automated scan included here:{" "}
                  {statusFile.scanned || "No scheduled scan yet"}.{" "}
                  {Object.keys(issues).length} automated flags. Link checks do
                  not verify admission rules. Links marked Check in browser
                  could not be monitored automatically at the initial check.
                </p>
              </section>
              <section className="pad">
                <h3>Check before applying</h3>
                {P.filter(review).map((p) => (
                  <button key={p.id} className="event" onClick={() => show(p)}>
                    <span>
                      {p.name} · {p.university}
                      <small>
                        {val(p, "warning") || "Source needs review"}
                      </small>
                    </span>
                    <ChevronRight />
                  </button>
                ))}
              </section>
              <section className="pad">
                <h3>{Object.keys(S).length} source and portal links</h3>
                {Object.entries(S).map(([k, s]) => (
                  <div className="border-b border-slate-200 py-3" key={k}>
                    <Link id={k} />
                    <small>
                      {new URL(s.url).host} · {date(s.checked)}{" "}
                      {issues[k]?.change ||
                        (s.manual ? " · Check in browser" : "")}
                    </small>
                  </div>
                ))}
              </section>
            </>
          )}
          {page === "Settings" && (
            <section className="pad">
              <h3>Backup and restore</h3>
              <p>
                Your shortlist, comparison, profile and tracker stay in this
                browser. Backups are readable JSON and can include personal
                details. Import private-profile.json to fill your profile while
                keeping tracked applications. Keep them private. Never enter
                passwords or upload backups to GitHub.
              </p>
              <div className="line wrap">
                <button
                  className="btn primary"
                  onClick={() =>
                    save("private-gradatlas.json", JSON.stringify(db, null, 2))
                  }
                >
                  <Download />
                  Export backup
                </button>
                <label className="btn cursor-pointer">
                  Import JSON
                  <input
                    type="file"
                    accept=".json"
                    className="hidden"
                    onChange={async (e) => {
                      const t = e.target;
                      try {
                        const file = t.files?.[0];
                        if (!file) return;
                        if (file.size > 2000000)
                          throw Error("Oversized backup");
                        const data = parseBackup(await file.text());
                        const onlyProfile =
                          file.name === "private-profile.json" &&
                          !Object.keys(data.records).length;
                        if (
                          confirm(
                            onlyProfile
                              ? "Import academic profile and keep current records?"
                              : "Replace your profile and tracker with this backup?",
                          )
                        ) {
                          setDb(
                            onlyProfile
                              ? { ...db, profile: data.profile }
                              : data,
                          );
                          setMsg("Restored backup");
                        }
                      } catch {
                        setMsg("Invalid backup. Local records were preserved.");
                      } finally {
                        t.value = "";
                      }
                    }}
                  />
                </label>
                <button
                  className="btn"
                  onClick={() => {
                    if (
                      confirm(
                        "Remove all personal GradAtlas data from this browser?",
                      )
                    )
                      setDb(fresh());
                  }}
                >
                  <Trash2 />
                  Clear local data
                </button>
              </div>
              <h3 className="mt-8">Public programme data</h3>
              <p>
                Edit the JSON source in the GitHub project to update admissions
                information. The public export excludes personal records.
              </p>
              <button
                className="btn"
                onClick={() =>
                  save(
                    "public-catalogue.json",
                    JSON.stringify(
                      {
                        programmes: P.map(({ review, ...p }) => p),
                        sources: S,
                      },
                      null,
                      2,
                    ),
                  )
                }
              >
                Export catalogue
              </button>
            </section>
          )}
        </div>
      </main>
      {mobile && (
        <Dialog title="Navigation" close={() => setMobile(false)}>
          <div className="pad">{menu}</div>
        </Dialog>
      )}
      {modal && (
        <Dialog title={modal} close={() => setModal("")}>
          <div className="pad">
            {modal === "Filters" ? (
              <>
                <p>
                  Combine filters to narrow results. Strict filters exclude
                  unknowns and flagged records.
                </p>
                <div className="line wrap my-4">
                  {regionChoice}
                  <select
                    aria-label="Subject"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                  >
                    <option value="">All subjects</option>
                    {unique(P.map((p) => p.area)).map((a) => (
                      <option key={a}>{a}</option>
                    ))}
                  </select>
                </div>
                <select
                  aria-label="University"
                  className="w-full mb-4"
                  value={university}
                  onChange={(e) => setUniversity(e.target.value)}
                >
                  <option value="">All universities</option>
                  {unique(P.map((p) => p.university)).map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
                <div className="options">
                  {checks.map((k) => (
                    <label key={k}>
                      <input
                        type="checkbox"
                        checked={chosen.includes(k)}
                        onChange={() => toggle(k)}
                      />
                      {k}
                    </label>
                  ))}
                </div>
              </>
            ) : (
              <div className="options">
                {Object.entries(labels).map(([k, l]) => (
                  <label key={k}>
                    <input
                      type="checkbox"
                      disabled={k === "name"}
                      checked={cols.includes(k)}
                      onChange={() =>
                        setCols(
                          cols.includes(k)
                            ? cols.filter((x) => x !== k)
                            : [...cols, k],
                        )
                      }
                    />
                    {l}
                  </label>
                ))}
              </div>
            )}
          </div>
          <footer>
            <button
              onClick={() => (modal === "Columns" ? setCols(initial) : reset())}
            >
              Reset
            </button>
            <button className="btn primary" onClick={() => setModal("")}>
              View {rows.length} results
            </button>
          </footer>
        </Dialog>
      )}
      {sel && (
        <Dialog side title="Programme details" close={() => setSel(undefined)}>
          <div className="pad">
            <div className="between">
              <Pill s={phase(sel, clock)} />
              {bookmark(sel)}
            </div>
            <h2>{sel.name}</h2>
            <p>
              {sel.university} · {sel.city}
              {sel.city === sel.state ? "" : " · " + sel.state}
            </p>
            <div className="line wrap">
              {val(sel, "website") !== val(sel, "daad") && (
                <Link id={val(sel, "website")} label="Official page" />
              )}
              {val(sel, "daad") && (
                <Link id={val(sel, "daad")} label="DAAD listing" />
              )}
              {val(sel, "form") && (
                <Link
                  id={val(sel, "form")}
                  label={val(sel, "testDate") ? "Register for exam" : "Form"}
                />
              )}
              {val(sel, "portal") && (
                <Link
                  id={val(sel, "portal")}
                  label={
                    val(sel, "portal") === val(sel, "website") ||
                    ["r8", "z8", "z4", "r4"].includes(val(sel, "portal"))
                      ? "How to apply"
                      : "Application portal"
                  }
                />
              )}
              <button className="btn" onClick={() => comp(sel)}>
                {curr.compare ? "Remove comparison" : "Compare"}
              </button>
              <button
                className="btn primary"
                onClick={() => {
                  change({ stage: curr.stage || "Interested", saved: true });
                  setTab("My application");
                }}
              >
                {curr.stage ? "Manage" : "Track application"}
              </button>
            </div>
          </div>
          <div className="tabs">
            {["Requirements", "Profile check", "My application"].map((t) => (
              <button
                className={t === tab ? "selected" : ""}
                onClick={() => setTab(t)}
                key={t}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="pad" key={tab}>
            {tab === "Requirements" ? (
              <>
                <div className="hint">
                  {sel.area} · {val(sel, "degree") || "Check degree"} · Partial
                  record. Select any documented field to see its source, date
                  and conditions. Unconfirmed fields have no verified answer
                  here.
                </div>
                {val(sel, "csEntry") && (
                  <p className="cs-summary">
                    A computer science background is listed. Check the required
                    modules, grades and language proof before applying.
                  </p>
                )}
                {val(sel, "warning") && (
                  <DetailRow k="warning" p={sel} expand />
                )}
                {!val(sel, "end") && (
                  <div className="notice">
                    {val(sel, "intake") === "Awaiting dates"
                      ? "Winter 2027/2028 application dates have not yet been officially announced."
                      : "No confirmed Winter 2027/28 closing date in this record. Standing schedules are for planning only."}
                  </div>
                )}
                {Object.entries(sections).map(([n, ks]) => {
                  const missing = ks.filter(
                    (k) => k !== "otherApplicants" && !sel.fields[k],
                  );
                  return (
                    <div className="group" key={n}>
                      <h3>{n}</h3>
                      {ks
                        .filter((k) => val(sel, k) != null)
                        .map((k) => (
                          <DetailRow
                            key={k}
                            k={k}
                            p={sel}
                            expand={[
                              "warning",
                              "listedWindow",
                              "moi",
                              "end",
                              "testDate",
                            ].includes(k)}
                          />
                        ))}
                      {missing.length > 0 && (
                        <details className="muted">
                          <summary>
                            Unconfirmed fields ({missing.length})
                          </summary>
                          <p>{missing.map((k) => labels[k]).join(" · ")}</p>
                        </details>
                      )}
                    </div>
                  );
                })}
                <DetailRow k="kind" p={sel} />
                <DetailRow k="degree" p={sel} />
              </>
            ) : tab === "Profile check" ? (
              <>
                <h3>Academic comparison</h3>
                {(review(sel) || val(sel, "intake") !== "Confirmed") && (
                  <p className="notice">
                    Double-check the intake and requirements before relying on
                    these values.
                  </p>
                )}
                <p>
                  These are individual checks on entered values. They cannot
                  confirm admission or official equivalence. Language routes may
                  be alternatives. A gap on one route can be resolved by
                  another.
                </p>
                {check(sel, g).map((x: any) => (
                  <div className="event" key={x.title}>
                    <span>
                      {x.title}
                      <small>
                        Entered {x.got || "—"} · Rule {x.need}
                      </small>
                    </span>
                    <Pill s={x.status} />
                  </div>
                ))}
                <p>
                  {val(sel, "subject") ||
                    "Subject requirements need manual verification."}
                </p>
                <button className="btn" onClick={() => go("My profile")}>
                  Edit academic profile
                </button>
              </>
            ) : (
              <>
                <h3>Application progress</h3>
                <p>
                  Stored in this browser. Keep credentials and sensitive
                  documents elsewhere.
                </p>
                <label>
                  Stage
                  <select
                    value={curr.stage || ""}
                    onChange={(e) => change({ stage: e.target.value })}
                  >
                    <option value="">Untracked</option>
                    {stages.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
                <div className="formgrid">
                  {(
                    ["reference", "paid", "task", "follow", "decision"] as const
                  ).map((k, i) => (
                    <label key={k}>
                      {
                        [
                          "Application ID",
                          "Amount paid (€)",
                          "Next task",
                          "Follow-up date",
                          "Decision",
                        ][i]
                      }
                      <input
                        type={
                          k === "follow"
                            ? "date"
                            : k === "paid"
                              ? "number"
                              : "text"
                        }
                        value={curr[k] || ""}
                        onChange={(e) =>
                          change({
                            [k]: e.target.value,
                            stage: curr.stage || "Interested",
                          })
                        }
                      />
                    </label>
                  ))}
                </div>
                <label>
                  Notes and evidence links
                  <textarea
                    value={curr.notes || ""}
                    onChange={(e) =>
                      change({
                        notes: e.target.value,
                        stage: curr.stage || "Interested",
                      })
                    }
                  />
                </label>
                <h3 className="mt-6">
                  Document checklist ·{" "}
                  {docs.filter((n) => curr.done?.includes(n)).length}/
                  {docs.length}
                </h3>
                <p>
                  Start with the items below and check the full official list
                  for your case. Add missing documents or personal tasks.
                </p>
                {docs.map((n) => (
                  <label className="check" key={n}>
                    <input
                      type="checkbox"
                      checked={curr.done?.includes(n) || false}
                      onChange={(e) =>
                        change({
                          stage: curr.stage || "Interested",
                          done: e.target.checked
                            ? [...(curr.done || []), n]
                            : curr.done?.filter((m) => n !== m),
                        })
                      }
                    />
                    {n}
                    {curr.extra?.includes(n) && (
                      <button
                        aria-label="Remove item"
                        onClick={() =>
                          change({
                            extra: curr.extra?.filter((m) => m !== n),
                            done: curr.done?.filter((m) => m !== n),
                          })
                        }
                      >
                        <X size={14} />
                      </button>
                    )}
                  </label>
                ))}
                <form
                  className="line mt-3"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (newdoc.trim() && !docs.includes(newdoc.trim()))
                      change({
                        extra: [...(curr.extra || []), newdoc.trim()],
                        stage: curr.stage || "Interested",
                      });
                    setNewdoc("");
                  }}
                >
                  <input
                    placeholder="Add an item"
                    value={newdoc}
                    onChange={(e) => setNewdoc(e.target.value)}
                  />
                  <button className="btn">Add</button>
                </form>
              </>
            )}
          </div>
        </Dialog>
      )}
      {msg && (
        <div role="status" className="toast">
          {msg}
        </div>
      )}
      {compare.length > 0 && page === "Explorer" && (
        <button className="float" onClick={() => go("Compare")}>
          <GitCompareArrows size={17} /> Compare {compare.length}{" "}
          <ArrowRight size={15} />
        </button>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
