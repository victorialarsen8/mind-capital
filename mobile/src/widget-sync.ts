import type { WidgetPayload } from "./widget-types";
import { getSecret, setSecret } from "./secret";

export type { WidgetPayload } from "./widget-types";

export async function publishWidget(payload: WidgetPayload) {
  await setSecret("thought-widget", JSON.stringify(payload));
}

export async function readWidget(): Promise<WidgetPayload | null> {
  const raw = await getSecret("thought-widget");
  if (!raw) return null;
  try {
    return JSON.parse(raw) as WidgetPayload;
  } catch {
    return null;
  }
}
