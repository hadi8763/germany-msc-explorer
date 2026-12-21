import test from "node:test";
import assert from "node:assert/strict";
import { phase, grade, feeTotal, berlin, ics, days } from "../src/core.mjs";
import programmes from "../data/programmes.json" with { type: "json" };
const find = (id) => programmes.find((p) => p.id === id);
test("Berlin midnight in winter and summer", () => {
  assert.equal(berlin(new Date("2027-02-14T23:05:00Z")), "2027-02-15 00:05");
  assert.equal(berlin(new Date("2027-04-30T22:05:00Z")), "2027-05-01 00:05");
  assert.equal(days("2027-03-29", "2027-03-27"), 2);
});
test("Recurring schedules do not open applications", () =>
  assert.equal(phase(find("hil-se"), "2027-05-15 12:00"), "Unconfirmed"));
test("No inferred opening date", () =>
  assert.equal(phase(find("goe-ads"), "2027-04-18 12:00"), "Opening unknown"));
test("Review prevents automatic opening", () =>
  assert.equal(
    phase({ ...find("ham-ds"), review: true }, "2027-02-20 12:00"),
    "Review required",
  ));
test("Bonn's EEA dates do not extend the non-EEA application period", () => {
  for (const id of ["bonn-cs", "bonn-ai", "bonn-cy"]) {
    const p = find(id);
    assert.equal(p.fields.scope.value, "Non-EEA applicants");
    assert.equal(phase(p, "2027-04-05 12:00"), "Open");
    assert.equal(phase(p, "2027-05-01 12:00"), "Due today");
    assert.equal(phase(p, "2027-06-20 12:00"), "Closed");
    assert.equal(p.fields.otherApplicants.value, "EEA applicants only");
    assert.deepEqual(p.fields.otherApplicants.period, {
      start: "2027-06-15",
      end: "2027-07-15",
    });
  }
});
test("Restricted or recurring dates never imply a confirmed winter deadline", () => {
  assert.equal(phase(find("rub-cs"), "2027-04-20 12:00"), "Review required");
  assert.equal(phase(find("saar-cs"), "2027-05-01 12:00"), "Unconfirmed");
});
test("10 am opening", () =>
  assert.equal(phase(find("fau-ai"), "2027-02-15 09:59"), "Upcoming"));
test("Due date is distinguished from confirmed open status", () =>
  assert.equal(phase(find("ham-ds"), "2027-03-31 09:00"), "Due today"));
test("Unknown grades stay unknown", () => {
  assert.equal(grade({ max: "4", gpa: "3" }), null);
  assert.equal(grade({ max: "4", min: "2", gpa: "3" }), 2.5);
});
test("Processing fee grouping", () =>
  assert.deepEqual(
    feeTotal(["brs-as", "wup-sim", "bonn-ai", "ham-ds"].map(find)),
    { total: 105, unknown: 1 },
  ));
test("Calendar export", () =>
  assert(
    ics([["2027-03-31", "End", "one"]]).includes("DTSTART;VALUE=DATE:20270331"),
  ));
test("Separate statistics are not counted as nested maths at Dortmund", () => {
  const f = find("tud-ds").fields;
  assert.equal(f.combined.value, 44);
  assert.equal(f.separateStats.value, 8);
  assert.equal(f.stats, undefined);
});
