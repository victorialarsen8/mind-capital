import { NextResponse } from "next/server";
import { deleteBackground, getBackground, saveBackground } from "@/lib/background";
import { getCurrentUser, userFromAuthorization } from "@/lib/session";

export const runtime = "nodejs";

async function viewer(request: Request) {
  return (await userFromAuthorization(request.headers.get("authorization"))) || (await getCurrentUser());
}

export async function GET(request: Request) {
  const user = await viewer(request);
  if (!user) return new NextResponse(null, { status: 401 });
  const image = await getBackground(user.id);
  if (!image) return new NextResponse(null, { status: 404 });
  return new NextResponse(new Uint8Array(image.bytes), {
    headers: { "Content-Type": image.mime, "Cache-Control": "private, max-age=60" },
  });
}

export async function POST(request: Request) {
  const user = await viewer(request);
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const body = (await request.json().catch(() => null)) as { mime?: string; data?: string } | null;
  if (!body?.mime || !body.data) return NextResponse.json({ error: "Choose an image." }, { status: 400 });
  try {
    await saveBackground(user.id, body.mime, body.data);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Choose an image." }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const user = await viewer(request);
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  await deleteBackground(user.id);
  return NextResponse.json({ ok: true });
}
