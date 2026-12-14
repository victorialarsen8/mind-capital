import { requestWidgetUpdate } from "react-native-android-widget";
import * as SecureStore from "expo-secure-store";
import { ThoughtAndroid } from "../widget/ThoughtAndroid";
import type { WidgetPayload } from "./widget-types";

export async function publishWidget(payload: WidgetPayload) {
  await SecureStore.setItemAsync("thought-widget", JSON.stringify(payload));
  await requestWidgetUpdate({
    widgetName: "Thought",
    renderWidget: () => <ThoughtAndroid payload={payload} />,
  }).catch(() => undefined);
}

export async function readWidget(): Promise<WidgetPayload | null> {
  const raw = await SecureStore.getItemAsync("thought-widget");
  if (!raw) return null;
  try {
    return JSON.parse(raw) as WidgetPayload;
  } catch {
    return null;
  }
}
