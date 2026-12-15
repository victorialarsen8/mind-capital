import { NextResponse } from "next/server";
import { blockMember, unblockMember } from "@/lib/discussion";
import { getCurrentUser, userFromAuthorization } from "@/lib/session";

export const runtime = "nodejs";

async function viewer(request: Request) {
  return (await userFromAuthorization(request.headers.get("authorization"))) || (await getCurrentUser());
}

export async function POST(request: Request) {
  const user = await viewer(request);
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const body = (await request.json().catch(() => ({}))) as { userId?: string };
  const result = await blockMember(user.id, body.userId || "");
  if ("error" in result) return NextResponse.json(result, { status: 400 });
  return NextResponse.json(result);
}

export async function DELETE(request: Request) {
  const user = await viewer(request);
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const body = (await request.json().catch(() => ({}))) as { userId?: string };
  await unblockMember(user.id, body.userId || "");
  return NextResponse.json({ ok: true });
}
