import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { savePushSubscription } from "@/lib/store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const body = (await request.json()) as { endpoint?: string; keys?: { p256dh?: string; auth?: string } };
  if (!body.endpoint || !body.keys?.p256dh || !body.keys.auth) {
    return NextResponse.json({ error: "The browser subscription was incomplete." }, { status: 400 });
  }
  await savePushSubscription(user.id, { endpoint: body.endpoint, p256dh: body.keys.p256dh, auth: body.keys.auth });
  return NextResponse.json({ ok: true });
}
