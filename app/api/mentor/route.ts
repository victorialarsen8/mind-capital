import { NextResponse } from "next/server";
import { mentorTurn } from "@/lib/mentor-turn";
import { getCurrentUser } from "@/lib/session";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in to use the mentor." }, { status: 401 });
  const body = (await request.json()) as Parameters<typeof mentorTurn>[1];
  const result = await mentorTurn(user, body);
  if (result.status !== 200) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ reply: result.reply, threadId: result.threadId });
}
