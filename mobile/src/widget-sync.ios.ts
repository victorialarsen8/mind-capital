import { ExtensionStorage } from "@bacons/apple-targets";
import * as SecureStore from "expo-secure-store";
import type { WidgetPayload } from "./widget-types";

const storage = new ExtensionStorage("group.com.mindcapital.app");

export async function publishWidget(payload: WidgetPayload) {
  await SecureStore.setItemAsync("thought-widget", JSON.stringify(payload));
  storage.set("thought", JSON.stringify(payload));
  ExtensionStorage.reloadWidget("ThoughtWidget");
}

export async function readWidget(): Promise<WidgetPayload | null> {
  const raw = storage.get("thought") || (await SecureStore.getItemAsync("thought-widget"));
  if (!raw) return null;
  try {
    return JSON.parse(raw) as WidgetPayload;
  } catch {
    return null;
  }
}
