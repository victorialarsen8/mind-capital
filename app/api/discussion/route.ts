import { NextResponse } from "next/server";
import { addDiscussionPost, listDiscussion } from "@/lib/discussion";
import { getCurrentUser, userFromAuthorization } from "@/lib/session";

export const runtime = "nodejs";

async function viewer(request: Request) {
  return (await userFromAuthorization(request.headers.get("authorization"))) || (await getCurrentUser());
}

export async function GET(request: Request) {
  const user = await viewer(request);
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const thoughtId = new URL(request.url).searchParams.get("thoughtId") || "";
  if (!thoughtId) return NextResponse.json({ posts: [] });
  return NextResponse.json({ posts: await listDiscussion(thoughtId, user.id) });
}

export async function POST(request: Request) {
  const user = await viewer(request);
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const body = (await request.json().catch(() => ({}))) as { thoughtId?: string; localDate?: string; body?: string };
  const result = await addDiscussionPost({
    userId: user.id,
    thoughtId: body.thoughtId || "",
    localDate: body.localDate || "",
    body: body.body || "",
  });
  if ("error" in result) return NextResponse.json(result, { status: result.error?.includes("hour") ? 429 : 400 });
  return NextResponse.json({ posts: await listDiscussion(body.thoughtId || "", user.id) });
}
