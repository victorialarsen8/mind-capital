import { FlexWidget, TextWidget } from "react-native-android-widget";
import type { WidgetPayload } from "../src/widget-types";

export function ThoughtAndroid({ payload }: { payload: WidgetPayload }) {
  return (
    <FlexWidget
      clickAction="OPEN_URI"
      clickActionData={{ uri: "mindcapital://today" }}
      accessibilityLabel="Thought of the Day"
      style={{
        height: "match_parent",
        width: "match_parent",
        backgroundColor: payload.front as `#${string}`,
        padding: 16,
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <TextWidget text="MIND CAPITAL" style={{ fontSize: 11, color: payload.muted as `#${string}` }} />
      <TextWidget text={payload.quote} style={{ fontSize: 16, color: payload.ink as `#${string}` }} />
      <TextWidget text={payload.author.toUpperCase()} style={{ fontSize: 11, color: payload.muted as `#${string}` }} />
    </FlexWidget>
  );
}
