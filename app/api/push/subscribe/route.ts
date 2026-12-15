import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { deletePushSubscription, listPushSubscriptions, savePushSubscription, updateUser } from "@/lib/store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const body = (await request.json()) as { endpoint?: string; keys?: { p256dh?: string; auth?: string } };
  if (!body.endpoint || !body.keys?.p256dh || !body.keys.auth) {
    return NextResponse.json({ error: "The browser subscription was incomplete." }, { status: 400 });
  }
  await savePushSubscription(user.id, { endpoint: body.endpoint, p256dh: body.keys.p256dh, auth: body.keys.auth });
  let deliveryChoice = user.profile.deliveryChoice;
  if (deliveryChoice === "none") deliveryChoice = "notification";
  if (deliveryChoice === "widget") deliveryChoice = "both";
  await updateUser(user.id, {
    profile: {
      ...user.profile,
      deliveryChoice,
      notifications: { ...user.profile.notifications, push: true },
    },
  });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  const body = (await request.json().catch(() => ({}))) as { endpoint?: string };
  if (!body.endpoint) return NextResponse.json({ error: "Missing subscription." }, { status: 400 });
  await deletePushSubscription(body.endpoint, user.id);
  const left = await listPushSubscriptions(user.id);
  if (left.length === 0) {
    await updateUser(user.id, {
      profile: { ...user.profile, notifications: { ...user.profile.notifications, push: false } },
    });
  }
  return NextResponse.json({ ok: true });
}
