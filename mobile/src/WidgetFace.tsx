import { StyleSheet, Text, View } from "react-native";
import type { WidgetPayload } from "./widget-types";

export function WidgetFace({ payload }: { payload: WidgetPayload }) {
  return (
    <View style={[styles.card, { backgroundColor: payload.front, borderColor: payload.muted }]}>
      <Text style={[styles.kicker, { color: payload.muted }]}>MIND CAPITAL</Text>
      <Text style={[styles.quote, { color: payload.ink }]}>{payload.quote}</Text>
      <Text style={[styles.author, { color: payload.muted }]}>{payload.author.toUpperCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 18, padding: 16, minHeight: 150, justifyContent: "space-between" },
  kicker: { fontSize: 11, letterSpacing: 1.4 },
  quote: { fontFamily: "CormorantGaramond_500Medium", fontSize: 22, lineHeight: 26, marginTop: 8 },
  author: { fontSize: 11, letterSpacing: 1.6, marginTop: 12 },
});
