const PLATFORMS = new Set(["pc", "steamdeck", "mac"]);
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_EMAIL_LENGTH = 254;

export const PLAYTEST_WAVE = "04";
export const PLAYTEST_WINDOW = "Q1 2026";

export type PlaytestBody = { email?: unknown; platform?: unknown };

export type ParsedBody = { ok: true; body: PlaytestBody } | { ok: false; error: string };

export type Validation = { ok: true; email: string; platform: string } | { ok: false; error: string };

export async function readPlaytestBody(request: Request): Promise<ParsedBody> {
  let parsed: unknown;
  try {
    parsed = await request.json();
  } catch {
    return { ok: false, error: "Request body must be valid JSON." };
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { ok: false, error: "Request body must be a JSON object." };
  }
  return { ok: true, body: parsed as PlaytestBody };
}

export function validatePlaytest(body: PlaytestBody): Validation {
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const platform = typeof body.platform === "string" ? body.platform : "";

  if (email.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(email)) {
    return { ok: false, error: "That email address doesn't parse." };
  }

  if (!PLATFORMS.has(platform)) {
    return { ok: false, error: "Choose a supported platform." };
  }

  return { ok: true, email, platform };
}
