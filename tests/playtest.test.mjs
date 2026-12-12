import test from "node:test";
import assert from "node:assert/strict";
import { readPlaytestBody, validatePlaytest } from "../lib/playtest.ts";

const parse = (raw) =>
  readPlaytestBody(
    new Request("http://localhost/api/playtest", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: raw,
    }),
  );

const bodyOf = (raw) => parse(raw).then((parsed) => (parsed.ok ? parsed.body : parsed));

test("a valid signup passes validation untouched", async () => {
  const parsed = await bodyOf(JSON.stringify({ email: "qa@example.com", platform: "pc" }));
  assert.deepEqual(validatePlaytest(parsed), { ok: true, email: "qa@example.com", platform: "pc" });
});

test("each supported platform is accepted", async () => {
  for (const platform of ["pc", "steamdeck", "mac"]) {
    const parsed = await bodyOf(JSON.stringify({ email: "qa@example.com", platform }));
    assert.equal(validatePlaytest(parsed).ok, true, platform);
  }
});

test("an unsupported platform is rejected with the form's message", async () => {
  for (const platform of ["switch", "PC", "", " pc", "steam"]) {
    const parsed = await bodyOf(JSON.stringify({ email: "qa@example.com", platform }));
    const result = validatePlaytest(parsed);
    assert.equal(result.ok, false, platform);
    assert.equal(result.error, "Choose a supported platform.", platform);
  }
});

test("a missing platform is rejected", async () => {
  const parsed = await bodyOf(JSON.stringify({ email: "qa@example.com" }));
  const result = validatePlaytest(parsed);
  assert.equal(result.ok, false);
  assert.equal(result.error, "Choose a supported platform.");
});

test("malformed emails are rejected with the form's message", async () => {
  for (const email of ["nope", "a@b", "a@b.c", "@b.co", "a@.co", "a b@c.co", "", "   "]) {
    const result = validatePlaytest({ email, platform: "pc" });
    assert.equal(result.ok, false, JSON.stringify(email));
    assert.equal(result.error, "That email address doesn't parse.", JSON.stringify(email));
  }
});

test("the 254 character boundary holds and 255 is rejected", () => {
  const domain = "@b.co";
  const at254 = `${"a".repeat(254 - domain.length)}${domain}`;
  const at255 = `${"a".repeat(255 - domain.length)}${domain}`;
  assert.equal(at254.length, 254);
  assert.equal(at255.length, 255);
  assert.equal(validatePlaytest({ email: at254, platform: "pc" }).ok, true);
  assert.equal(validatePlaytest({ email: at255, platform: "pc" }).ok, false);
});

test("a non-string email or platform is rejected instead of coerced", () => {
  for (const email of [null, 42, { address: "a@b.co" }, ["a@b.co"], undefined]) {
    assert.equal(validatePlaytest({ email, platform: "pc" }).ok, false, JSON.stringify(email));
  }
  for (const platform of [null, 0, ["pc"], { id: "pc" }, undefined]) {
    assert.equal(validatePlaytest({ email: "qa@example.com", platform }).ok, false, JSON.stringify(platform));
  }
});

test("email is validated before platform, as the form orders them", () => {
  const result = validatePlaytest({ email: "nope", platform: "switch" });
  assert.equal(result.ok, false);
  assert.equal(result.error, "That email address doesn't parse.");
});

test("emails are trimmed before validation", () => {
  assert.deepEqual(validatePlaytest({ email: "  op@biome.net  ", platform: "mac" }), {
    ok: true,
    email: "op@biome.net",
    platform: "mac",
  });
});

test("invalid JSON is reported as invalid JSON", async () => {
  const parsed = await parse("{ not json");
  assert.deepEqual(parsed, { ok: false, error: "Request body must be valid JSON." });
});

test("JSON that is not an object is rejected, never thrown on", async () => {
  for (const raw of ["null", "[]", '"a@b.co"', "42", "true"]) {
    const parsed = await parse(raw);
    assert.deepEqual(parsed, { ok: false, error: "Request body must be a JSON object." }, raw);
  }
});

test("unknown fields are ignored", async () => {
  const parsed = await bodyOf(JSON.stringify({ email: "qa@example.com", platform: "pc", admin: true }));
  assert.deepEqual(validatePlaytest(parsed), { ok: true, email: "qa@example.com", platform: "pc" });
});
