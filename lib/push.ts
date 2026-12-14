import webpush from "web-push";
import { integrationStatus } from "./config";
import { listPushSubscriptions } from "./store";

export type PushResult = { status: "sent" | "unconfigured" | "skipped" | "failed"; detail: string };

function configure() {
  const status = integrationStatus();
  if (!status.push) return false;
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT!.trim(),
    process.env.VAPID_PUBLIC_KEY!.trim(),
    process.env.VAPID_PRIVATE_KEY!.trim(),
  );
  return true;
}

export async function sendPush(userId: string, payload: { title: string; body: string; href: string }): Promise<PushResult> {
  if (!configure()) {
    return { status: "unconfigured", detail: "Web push needs VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, and VAPID_SUBJECT." };
  }
  const subscriptions = await listPushSubscriptions(userId);
  if (subscriptions.length === 0) return { status: "skipped", detail: "No browser is subscribed." };
  const failures: string[] = [];
  let sent = 0;
  for (const subscription of subscriptions) {
    try {
      await webpush.sendNotification(subscription, JSON.stringify(payload));
      sent += 1;
    } catch (error) {
      failures.push(error instanceof Error ? error.message : "Push failed.");
    }
  }
  if (sent === 0) return { status: "failed", detail: failures.join(" ") };
  return { status: "sent", detail: `Delivered to ${sent} browser${sent === 1 ? "" : "s"}.` };
}
