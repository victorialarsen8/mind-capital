import { NextResponse } from "next/server";
import { deleteDiscussionPost, editDiscussionPost } from "@/lib/discussion";
import { getCurrentUser, userFromAuthorization } from "@/lib/session";

export const runtime = "nodejs";

async function viewer(request: Request) {
  return (await userFromAuthorization(request.headers.get("authorization"))) || (await getCurrentUser());
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await viewer(request);
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const { id } = await context.params;
  const body = (await request.json().catch(() => ({}))) as { body?: string };
  const result = await editDiscussionPost(user.id, id, body.body || "", user.role === "admin");
  if ("error" in result) return NextResponse.json(result, { status: 400 });
  return NextResponse.json(result);
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await viewer(request);
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const { id } = await context.params;
  const result = await deleteDiscussionPost(user.id, id, user.role === "admin");
  if ("error" in result) return NextResponse.json(result, { status: 400 });
  return NextResponse.json(result);
}
