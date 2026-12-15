import { NextResponse } from "next/server";
import { deleteAvatar, getAvatar, saveAvatar } from "@/lib/avatar";
import { getCurrentUser, userFromAuthorization } from "@/lib/session";

export const runtime = "nodejs";

async function viewer(request: Request) {
  return (await userFromAuthorization(request.headers.get("authorization"))) || (await getCurrentUser());
}

function image(avatar: { mime: string; bytes: Buffer }) {
  return new NextResponse(new Uint8Array(avatar.bytes), {
    headers: { "Content-Type": avatar.mime, "Cache-Control": "private, max-age=60" },
  });
}

export async function GET(request: Request) {
  const user = await viewer(request);
  if (!user) return new NextResponse(null, { status: 401 });
  const avatar = await getAvatar(user.id);
  if (!avatar) return new NextResponse(null, { status: 404 });
  return image(avatar);
}

export async function POST(request: Request) {
  const user = await viewer(request);
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const body = (await request.json().catch(() => null)) as { mime?: string; data?: string } | null;
  if (!body?.mime || !body.data) return NextResponse.json({ error: "Choose a photograph." }, { status: 400 });
  try {
    await saveAvatar(user.id, body.mime, body.data);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Choose a photograph." }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const user = await viewer(request);
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  await deleteAvatar(user.id);
  return NextResponse.json({ ok: true });
}
