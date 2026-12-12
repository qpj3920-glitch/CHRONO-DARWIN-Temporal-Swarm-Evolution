import { NextResponse } from "next/server";
import { PLAYTEST_WAVE, PLAYTEST_WINDOW, readPlaytestBody, validatePlaytest } from "@/lib/playtest";

export async function POST(request: Request) {
  const parsed = await readPlaytestBody(request);
  if (!parsed.ok) {
    return NextResponse.json({ ok: false, error: parsed.error }, { status: 400 });
  }

  const validation = validatePlaytest(parsed.body);
  if (!validation.ok) {
    return NextResponse.json({ ok: false, error: validation.error }, { status: 400 });
  }

  await new Promise((resolve) => setTimeout(resolve, 650));

  return NextResponse.json({
    ok: true,
    wave: PLAYTEST_WAVE,
    window: PLAYTEST_WINDOW,
    platform: validation.platform,
  });
}
