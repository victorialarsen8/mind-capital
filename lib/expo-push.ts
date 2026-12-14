import type { PushResult } from "./push";
import { listExpoPushTokens } from "./store";

export async function sendExpoPush(userId: string, payload: { title: string; body: string; href: string }): Promise<PushResult> {
  const tokens = await listExpoPushTokens(userId);
  if (tokens.length === 0) return { status: "skipped", detail: "No phone is registered for Expo push." };
  const messages = tokens.map((item) => ({
    to: item.token,
    title: payload.title,
    body: payload.body,
    sound: "default",
    data: { href: payload.href },
  }));
  const headers: Record<string, string> = {
    Accept: "application/json",
    "Accept-Encoding": "gzip, deflate",
    "Content-Type": "application/json",
  };
  const access = process.env.EXPO_ACCESS_TOKEN?.trim();
  if (access) headers.Authorization = `Bearer ${access}`;
  try {
    const response = await fetch("https://exp.host/--/api/v2/push/send", {
      method: "POST",
      headers,
      body: JSON.stringify(messages),
    });
    if (!response.ok) return { status: "failed", detail: `Expo push returned ${response.status}.` };
    return { status: "sent", detail: `Delivered to ${tokens.length} phone${tokens.length === 1 ? "" : "s"}.` };
  } catch (error) {
    return { status: "failed", detail: error instanceof Error ? error.message : "Expo push failed." };
  }
}
