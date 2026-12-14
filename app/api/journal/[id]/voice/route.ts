import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { getVoice } from "@/lib/store";

export const runtime = "nodejs";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return new NextResponse("Sign in required.", { status: 401 });
  const { id } = await context.params;
  const voice = await getVoice(user.id, id);
  if (!voice) return new NextResponse("No voice note.", { status: 404 });
  const match = /^data:([^;]+);base64,(.+)$/.exec(voice.data);
  const mime = match?.[1] || voice.mime || "audio/webm";
  const base64 = match?.[2] || voice.data;
  const bytes = Uint8Array.from(Buffer.from(base64, "base64"));
  return new NextResponse(bytes, { headers: { "Content-Type": mime, "Cache-Control": "private, no-store" } });
}
