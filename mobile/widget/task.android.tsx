import { registerWidgetTaskHandler } from "react-native-android-widget";
import * as SecureStore from "expo-secure-store";
import { ThoughtAndroid } from "./ThoughtAndroid";
import type { WidgetPayload } from "../src/widget-types";

const fallback: WidgetPayload = {
  quote: "Open Mind Capital for today's thought.",
  author: "Mind Capital",
  front: "#3e1520",
  ink: "#f6f0e6",
  muted: "#e4d2b0",
  next: new Date().toISOString(),
};

registerWidgetTaskHandler(async ({ renderWidget }) => {
  const raw = await SecureStore.getItemAsync("thought-widget");
  let payload = fallback;
  if (raw) {
    try {
      payload = JSON.parse(raw) as WidgetPayload;
    } catch {
      payload = fallback;
    }
  }
  renderWidget(<ThoughtAndroid payload={payload} />);
});
