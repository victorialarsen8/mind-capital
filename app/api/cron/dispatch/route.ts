import { NextResponse } from "next/server";
import { dispatchNotifications } from "@/lib/dispatch";

export const runtime = "nodejs";

export async function GET(request: Request) {
  return dispatch(request);
}

export async function POST(request: Request) {
  return dispatch(request);
}

async function dispatch(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) {
    return NextResponse.json({ error: "Cron needs configuration. Set CRON_SECRET and send it as Authorization: Bearer <secret>." }, { status: 503 });
  }
  if (request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized cron request." }, { status: 401 });
  }
  const { boot } = await import("@/lib/boot");
  await boot();
  const result = await dispatchNotifications("day");
  return NextResponse.json(result);
}
