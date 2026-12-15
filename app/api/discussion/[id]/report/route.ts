import { NextResponse } from "next/server";
import { reportDiscussionPost } from "@/lib/discussion";
import { getCurrentUser, userFromAuthorization } from "@/lib/session";

export const runtime = "nodejs";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = (await userFromAuthorization(request.headers.get("authorization"))) || (await getCurrentUser());
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const { id } = await context.params;
  const body = (await request.json().catch(() => ({}))) as { reason?: string };
  const result = await reportDiscussionPost(user.id, id, body.reason || "");
  if ("error" in result) return NextResponse.json(result, { status: 400 });
  return NextResponse.json(result);
}
