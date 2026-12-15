import { NextResponse } from "next/server";
import { getAvatar } from "@/lib/avatar";
import { getCurrentUser, userFromAuthorization } from "@/lib/session";

export const runtime = "nodejs";

export async function GET(request: Request, context: { params: Promise<{ userId: string }> }) {
  const viewer = (await userFromAuthorization(request.headers.get("authorization"))) || (await getCurrentUser());
  if (!viewer) return new NextResponse(null, { status: 401 });
  const { userId } = await context.params;
  if (!/^[-a-zA-Z0-9]+$/.test(userId)) return new NextResponse(null, { status: 404 });
  const avatar = await getAvatar(userId);
  if (!avatar) return new NextResponse(null, { status: 404 });
  return new NextResponse(new Uint8Array(avatar.bytes), {
    headers: { "Content-Type": avatar.mime, "Cache-Control": "private, max-age=60" },
  });
}
