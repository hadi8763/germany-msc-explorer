import { programmes as data, sources } from "./catalogue.mjs";
import monitor from "../data/monitor.json";
import { phase, active, val, days, grade } from "./core.mjs";
export interface Fact {
  value: string | number;
  period?: { start: string; end: string };
  source: string;
  section: string;
  status: string;
  note: string;
}
export interface Program {
  id: string;
  name: string;
  area: string;
  city: string;
  state: string;
  university: string;
  fields: Record<string, Fact>;
  review?: boolean;
}
export type Profile = Record<string, string>;
export type Track = {
  stage?: string;
  notes?: string;
  follow?: string;
  task?: string;
  reference?: string;
  paid?: string;
  decision?: string;
  done?: string[];
  extra?: string[];
  saved?: boolean;
  compare?: boolean;
};
export type Local = { profile: Profile; records: Record<string, Track> };
export const S: Record<
  string,
  { title: string; url: string; checked: string; manual?: boolean }
> = sources;
export const issues = monitor.issues as Record<string, { change: string }>;
export const flagged = (f: Fact) => !!(issues[f.source] || issues[f.value]);
export const P: Program[] = (data as unknown as Program[]).map((p) => ({
  ...p,
  review: Object.values(p.fields).some(flagged),
}));
export const targetIntake = "Winter 2027/28";
export const labels: Record<string, string> = {
  num: "#",
  university: "University",
  name: "Programme",
  area: "Subject",
  city: "City",
  state: "State",
  kind: "Public / private",
  degree: "Degree",
  daad: "DAAD entry",
  csEntry: "CS background",
  season: "DAAD intake pattern",
  duration: "Programme length",
  listedWindow: "DAAD dates to check",
  listedIELTS: "DAAD IELTS Academic",
  language: "Teaching language",
  targetIntake: "Target intake",
  intake: "Intake status",
  start: "Applications open",
  end: "Deadline",
  otherApplicants: "Other applicant groups",
  nonEU: "Non-EU deadline",
  remaining: "Days left",
  status: "Status",
  moi: "MOI",
  malaysia: "Malaysia MOI",
  ielts: "IELTS",
  bands: "IELTS bands",
  toefl: "TOEFL",
  german: "German",
  grade: "Minimum grade",
  ects: "Entry ECTS",
  years: "3-year degree",
  subject: "Subject requirements",
  theory: "Theory credits",
  programming: "Software credits",
  security: "Security credits",
  thesis: "Thesis credits",
  exam: "Entrance exam",
  interview: "Interview",
  gre: "GRE",
  work: "Experience",
  fee: "Application fee",
  ua: "Uni-assist",
  vpd: "VPD",
  tuition: "Tuition / semester",
  semester: "Contribution",
  scholarship: "Scholarship",
  method: "Route",
  account: "Account",
  portal: "Portal",
  website: "Programme source",
  regulations: "Regulations",
  docs: "Documents",
  eligibility: "Eligibility",
  stage: "My status",
  notes: "My notes",
  evidence: "Evidence",
  checked: "Last checked",
  verification: "Verification",
  usual: "Standing schedule",
  scope: "Applicant category",
  warning: "Check carefully",
  opensAt: "Opening time",
  closeTime: "Closing time",
  decision: "Decision",
  commence: "Semester starts",
  rolling: "Review schedule",
  cefr: "English level",
  proof: "English evidence",
  online: "IELTS Online",
  pte: "PTE",
  alternative: "Other routes",
  validity: "Test validity",
  oneSkill: "One Skill Retake",
  ranking: "Selection",
  math: "Maths credits",
  stats: "Statistics within maths",
  separateStats: "Separate statistics",
  combined: "Combined credits",
  cs: "CS credits",
  business: "Business credits",
  rank: "Class rank",
  bridge: "Bridging credits",
  processing: "Processing charge",
  direct: "Direct fee",
  free: "Free application",
  steps: "Application steps",
  recognition: "Recognition",
  form: "Form",
  instructions: "Instructions",
  testDate: "Exam registration",
  examPeriod: "Exam period",
  vpdDate: "VPD deadline",
  enrol: "Enrolment deadline",
  fundDate: "Funding deadline",
  contact: "Contact",
  handbook: "Handbook",
  faq: "FAQ",
};
export const links = [
  "account",
  "daad",
  "website",
  "portal",
  "instructions",
  "regulations",
  "recognition",
  "form",
  "contact",
  "faq",
  "handbook",
];
export const sections: Record<string, string[]> = {
  [`${targetIntake} · Application dates`]:
    "intake season duration scope start end opensAt closeTime otherApplicants listedWindow usual rolling decision commence testDate examPeriod vpdDate enrol fundDate".split(
      " ",
    ),
  Language:
    "language moi malaysia proof cefr ielts listedIELTS bands online oneSkill toefl pte alternative validity german".split(
      " ",
    ),
  "Academic requirements":
    "csEntry subject grade years ects bridge math stats separateStats combined cs business theory programming security thesis rank exam interview gre work ranking".split(
      " ",
    ),
  Costs: "fee direct processing tuition semester scholarship".split(" "),
  "How to apply":
    "method ua vpd steps docs website daad portal account instructions recognition form regulations handbook faq contact".split(
      " ",
    ),
};
export const initial = ["name", "end", "moi", "ielts", "fee"];
export const date = (s: string) =>
  s
    ? new Date(s + "T12:00Z").toLocaleDateString("en-GB", {
        year: "numeric",
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      })
    : "Unconfirmed";
export function displayFact(f: Fact) {
  const v = String(f.value);
  if (f.period) return `${v} · ${date(f.period.start)} – ${date(f.period.end)}`;
  return /^\d{4}-\d\d-\d\d$/.test(v) ? date(v) : v.replaceAll("|", " · ");
}
export const checks = [
  "Winter confirmed",
  "DAAD listings",
  "CS background listed",
  "MSc",
  "DAAD dates to check",
  "Open now",
  "Upcoming",
  "MOI accepted",
  "English track",
  "Free application",
  "Tuition-free",
  "Public",
  "Malaysia MOI confirmed",
  "No IELTS via MOI",
  "180 ECTS",
  "3-year accepted",
  "No German",
  "No GRE",
  "No entrance exam",
  "No experience",
  "No uni-assist",
  "No VPD",
  "Free direct",
  "Fully verified",
  "Best options for me",
  "Potential matches",
  "Review required",
  "Within 30 days",
  "Direct portal",
  "Known IELTS",
  "No MOI",
];
export function filter(p: Program, k: string, g: Profile, clock: string) {
  const v = (key: string) => val(p, key),
    s = phase(p, clock);
  if (k === "DAAD listings") return !!v("daad");
  if (k === "Review required") return s === k;
  if (k === "Potential matches")
    return (
      !p.review &&
      !v("warning") &&
      v("language")?.includes("English") &&
      ["Accepted", "Conditional", "Individual review"].includes(v("moi")) &&
      s !== "Closed"
    );
  if (p.review || v("warning")) return false;
  switch (k) {
    case "CS background listed":
      return !!v("csEntry");
    case "MSc":
      return !!v("degree")?.includes("MSc");
    case "DAAD dates to check":
      return !!v("listedWindow");
    case "Winter confirmed":
      return v("intake") === "Confirmed";
    case "Upcoming":
      return s === "Upcoming";
    case "Open now":
      return active(s);
    case "MOI accepted":
    case "No IELTS via MOI":
      return v("moi") === "Accepted";
    case "English track":
      return (
        !!v("language")?.includes("English") &&
        v("language") !== "English & German"
      );
    case "Free application":
      return v("free") === "Yes";
    case "Free direct":
      return v("direct") === "€0";
    case "Tuition-free":
      return v("tuition") === "€0";
    case "Public":
      return v("kind") === "Public";
    case "Malaysia MOI confirmed":
      return v("malaysia") === "Yes";
    case "180 ECTS":
      return v("ects") === 180;
    case "3-year accepted":
      return v("years") === "Yes";
    case "No German":
      return ["Not required", "No certificate required"].includes(v("german"));
    case "No GRE":
      return ["No", "Recommended, optional"].includes(v("gre"));
    case "No entrance exam":
      return v("exam") === "No";
    case "No experience":
      return ["No", "Bonus only"].includes(v("work"));
    case "No uni-assist":
      return v("ua") === "No";
    case "No VPD":
      return v("vpd") === "No";
    case "Within 30 days":
      return (
        days(v("end"), clock.slice(0, 10)) >= 0 &&
        days(v("end"), clock.slice(0, 10)) <= 30
      );
    case "Known IELTS":
      return !!v("ielts");
    case "No MOI":
      return v("moi") === "Not accepted" || v("malaysia") === "No";
    case "Direct portal":
      return (
        !!v("portal") &&
        v("ua") !== "Yes" &&
        v("portal") !== v("website") &&
        [
          "Direct",
          "Direct form",
          "Department portal",
          "TUconnect",
          "FAU campo",
          "University portal",
        ].includes(v("method"))
      );
    case "Fully verified":
      return v("verified") === "Yes";
    case "Best options for me":
      return (
        v("verified") === "Yes" &&
        v("malaysia") === "Yes" &&
        v("moi") === "Accepted" &&
        g.moi === "Yes" &&
        v("tuition") === "€0" &&
        v("kind") === "Public" &&
        v("intake") === "Confirmed" &&
        v("language")?.includes("English") &&
        v("years") === "Yes" &&
        v("ects") === 180 &&
        grade(g) != null &&
        grade(g)! <= Number(v("grade")) &&
        +g.ects >= 180
      );
    default:
      return false;
  }
}
export const stages = [
  "Interested",
  "Preparing documents",
  "Account created",
  "Waiting for VPD",
  "Ready to submit",
  "Application started",
  "Submitted",
  "Under review",
  "More documents needed",
  "Exam scheduled",
  "Interview",
  "Waitlisted",
  "Conditional offer",
  "Admitted",
  "Offer accepted",
  "Rejected",
  "Enrolled",
  "Withdrawn",
];
export const profileLabels: Profile = {
  nationality: "Citizenship",
  country: "Degree country",
  university: "University",
  degree: "Degree",
  years: "Years of study",
  credits: "Local credits",
  ects: "Estimated total ECTS",
  gpa: "CGPA",
  max: "Maximum GPA",
  min: "Minimum passing GPA",
  math: "Mathematics ECTS",
  stats: "Statistics within maths",
  separateStats: "Separate statistics credits",
  combined: "Combined relevant credits",
  cs: "Computer science ECTS",
  business: "Business ECTS",
  theory: "Theory ECTS",
  programming: "Software ECTS",
  security: "Security ECTS",
  thesis: "Thesis ECTS",
  moi: "English MOI available",
  ielts: "IELTS overall",
  work: "Years of experience",
};
export const fresh = (): Local => ({ profile: {}, records: {} });
export function parseBackup(raw: string): Local {
  if (raw.length > 2000000) throw Error("File too large");
  const obj = JSON.parse(raw),
    result = fresh();
  if (
    !obj?.profile ||
    !obj.records ||
    Array.isArray(obj.profile) ||
    Array.isArray(obj.records) ||
    typeof obj.records !== "object" ||
    typeof obj.profile !== "object"
  )
    throw Error("Invalid backup");
  for (const [key, value] of Object.entries(obj.profile)) {
    if (!Object.hasOwn(profileLabels, key) || typeof value !== "string")
      throw Error("Unknown profile field");
    result.profile[key] = value;
  }
  for (const [id, r] of Object.entries(obj.records)) {
    if (
      !P.some((p) => p.id === id) ||
      !r ||
      typeof r !== "object" ||
      Array.isArray(r)
    )
      throw Error("Unknown record");
    for (const [k, v] of Object.entries(r)) {
      if (["saved", "compare"].includes(k) && typeof v === "boolean") continue;
      if (
        [
          "stage",
          "notes",
          "task",
          "reference",
          "follow",
          "paid",
          "decision",
        ].includes(k) &&
        typeof v === "string" &&
        (k !== "follow" || !v || /^\d{4}-\d\d-\d\d$/.test(v))
      )
        continue;
      if (
        ["done", "extra"].includes(k) &&
        Array.isArray(v) &&
        v.every((x) => typeof x === "string")
      )
        continue;
      throw Error("Invalid field");
    }
    result.records[id] = r;
  }
  return result;
}
