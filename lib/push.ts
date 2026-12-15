import webpush from "web-push";
import { integrationStatus } from "./config";
import { deletePushSubscription, listPushSubscriptions } from "./store";

export type PushResult = { status: "sent" | "unconfigured" | "skipped" | "failed"; detail: string };

export function thoughtNotification(text: string, attribution: string) {
  const credit = attribution.trim() ? ` — ${attribution.trim()}` : "";
  const limit = 180;
  let quote = text.replace(/\s+/g, " ").trim();
  if (quote.length + credit.length > limit) {
    const room = Math.max(24, limit - credit.length - 1);
    const cut = quote.slice(0, room);
    const space = cut.lastIndexOf(" ");
    quote = `${(space > 24 ? cut.slice(0, space) : cut).trimEnd()}…`;
  }
  return { title: "Mind Capital", body: `${quote}${credit}` };
}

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
      const statusCode = typeof error === "object" && error && "statusCode" in error ? Number((error as { statusCode?: number }).statusCode) : 0;
      if (statusCode === 404 || statusCode === 410) {
        await deletePushSubscription(subscription.endpoint);
        continue;
      }
      failures.push(error instanceof Error ? error.message : "Push failed.");
    }
  }
  if (sent === 0) return { status: "failed", detail: failures.join(" ") };
  return { status: "sent", detail: `Delivered to ${sent} browser${sent === 1 ? "" : "s"}.` };
}
