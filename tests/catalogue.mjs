import test from "node:test";
import assert from "node:assert/strict";
import { programmes, sources, institutions } from "../src/catalogue.mjs";
import { phase, val } from "../src/core.mjs";
import base from "../data/programmes.json" with { type: "json" };
import cities from "../data/cities.json" with { type: "json" };
import listings from "../data/daad.json" with { type: "json" };
import reviewed from "../data/admissions.json" with { type: "json" };
const byId = new Map(programmes.map((p) => [p.id, p]));
test("All providers from the unfiltered DAAD international index are retained", () => {
  assert.equal(institutions.length, 231);
  assert.equal(
    new Set(institutions.map((i) => i.name)).size,
    institutions.length,
  );
  assert.equal(
    new Set(institutions.map((i) => i.university)).size,
    institutions.length,
  );
  assert.equal(
    institutions.reduce((sum, i) => sum + i.offers, 0),
    2514,
  );
});
test("Every listing resolves to one programme and one DAAD source", () => {
  const keys = new Set(listings.map((x) => x.key));
  assert.equal(keys.size, listings.length);
  for (const key of Object.keys(reviewed.programmes))
    assert(keys.has(key), key);
  for (const { key, url, match, season } of listings) {
    const source = "daad-" + key;
    const p = byId.get(match || source);
    assert.equal(val(p, "daad"), source);
    assert.equal(sources[source].url, url);
    const link = new URL(url);
    assert(
      ["www.daad.de", "www2.daad.de", "ip.daad.de"].includes(link.hostname),
    );
    assert(link.pathname.endsWith(key + "/"), key);
    assert(["Winter", "Winter and summer"].includes(season), key);
    if (!match && !reviewed.programmes[key]?.intake) {
      assert(!val(p, "intake") && !val(p, "start") && !val(p, "end"), key);
      assert.equal(phase(p, "2027-04-02 12:00"), "Unconfirmed");
    }
  }
});
test("Merging preserves saved programme identifiers and university deadlines", () => {
  assert.equal(
    programmes.length,
    base.length + listings.filter((l) => !l.match).length,
  );
  for (const p of base) {
    const current = byId.get(p.id);
    assert.equal(current.name, p.name);
    for (const k of ["intake", "scope", "start", "end", "otherApplicants"])
      assert.deepEqual(current.fields[k], p.fields[k]);
  }
});
test("Map locations and eligibility signals are documented", () => {
  for (const p of programmes) {
    const [state, lat, lon] = cities[p.city];
    assert.equal(state, p.state, p.city);
    assert(lat > 47 && lat < 56 && lon > 5 && lon < 16, p.city);
    if (val(p, "csEntry"))
      assert(sources[p.fields.csEntry.source] && p.fields.csEntry.note, p.id);
  }
});
test("Published winter windows are distinct from DAAD planning dates", () => {
  const april = "2027-04-15 12:00";
  assert.equal(phase(byId.get("daad-4591"), april), "Open");
  assert.equal(phase(byId.get("daad-5351"), april), "Upcoming");
  assert.equal(phase(byId.get("daad-5351"), "2027-05-04 12:00"), "Open");
  assert.equal(phase(byId.get("daad-9704"), april), "Unconfirmed");
  assert.equal(phase(byId.get("daad-9921"), april), "Opening unknown");
  assert(!byId.has("daad-w67120"));
});
