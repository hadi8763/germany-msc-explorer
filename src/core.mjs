export const berlin = (date = new Date()) =>
  new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Berlin",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
export const days = (a, b) =>
  Math.round((Date.parse(a) - Date.parse(b)) / 86400000);
export const val = (p, k) => p.fields[k]?.value;
export function phase(p, clock = berlin()) {
  const v = (k) => val(p, k),
    d = clock.slice(0, 10),
    t = clock.slice(11);
  if (p.review || v("warning")) return "Review required";
  if (v("intake") !== "Confirmed") return v("intake") || "Unconfirmed";
  if (v("end") && v("end") < d) return "Closed";
  if (v("end") === d)
    return v("time") && t > v("time") ? "Closed" : "Due today";
  if (!v("start")) return "Opening unknown";
  if (v("start") > d || (v("start") === d && v("opensAt") > t))
    return "Upcoming";
  if (!v("end")) return "Check deadline";
  return days(v("end"), d) <= 14 ? "Closing soon" : "Open";
}
export function grade(g) {
  const a = Number(g.max),
    b = Number(g.gpa),
    c = Number(g.min);
  if (!g.max || !g.gpa || !g.min || !(a > c && a >= b && b >= c)) return null;
  return 1 + (3 * (a - b)) / (a - c);
}
export const active = (s) => ["Open", "Closing soon"].includes(s);
export function feeTotal(items) {
  let total = 0,
    u = 0,
    unknown = 0;
  for (const p of items) {
    const fee = val(p, "fee");
    if (fee === "€75 / €30") total += u++ ? 30 : 75;
    else if (/^€\d+$/.test(fee)) total += +fee.slice(1);
    else unknown++;
  }
  return { total, unknown };
}
export function check(p, g) {
  const v = (k) => val(p, k),
    n = grade(g),
    checks = [];
  const part = (title, got, need, ok) =>
    checks.push({
      title,
      got,
      need,
      status: got == null || got === "" ? "Check" : ok ? "Meets" : "Review gap",
    });
  if (v("grade") && /^\d/.test(v("grade")))
    part(
      "German grade estimate",
      n?.toFixed(2),
      v("grade"),
      n <= parseFloat(v("grade")),
    );
  if (v("ects"))
    part(
      "Estimated credits",
      g.ects,
      v("bridge") || v("ects"),
      +g.ects >= v("ects"),
    );
  for (const k of [
    "math",
    "stats",
    "separateStats",
    "combined",
    "cs",
    "business",
    "theory",
    "programming",
    "security",
    "thesis",
  ])
    if (v(k)) part(k + " ECTS", g[k], v(k), +g[k] >= v(k));
  if (v("ielts"))
    part("IELTS route", g.ielts, v("ielts"), +g.ielts >= +v("ielts"));
  if (v("moi"))
    part(
      "MOI route",
      g.moi,
      v("moi"),
      g.moi === "Yes" && v("moi") === "Accepted",
    );
  return checks;
}
export function ics(events) {
  const esc = (s) =>
    s
      .replaceAll("\\", "\\\\")
      .replaceAll("\n", "\\n")
      .replaceAll(",", "\\,")
      .replaceAll(";", "\\;");
  const stamp =
    new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//GradAtlas//Winter 2027//EN",
    ...events.flatMap(([date, name, id]) => [
      "BEGIN:VEVENT",
      "UID:" + id + "@gradatlas.local",
      "DTSTAMP:" + stamp,
      "DTSTART;VALUE=DATE:" + date.replaceAll("-", ""),
      "SUMMARY:" + esc(name),
      "BEGIN:VALARM",
      "TRIGGER:-P7D",
      "ACTION:DISPLAY",
      "DESCRIPTION:Check application",
      "END:VALARM",
      "END:VEVENT",
    ]),
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
