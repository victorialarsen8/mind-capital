import { NextResponse } from "next/server";

export function GET() {
  const publicKey = process.env.VAPID_PUBLIC_KEY?.trim();
  if (!publicKey || !process.env.VAPID_PRIVATE_KEY?.trim() || !process.env.VAPID_SUBJECT?.trim()) {
    return NextResponse.json({ error: "Web push needs VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, and VAPID_SUBJECT." }, { status: 503 });
  }
  return NextResponse.json({ publicKey });
}
