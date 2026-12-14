import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text } from "react-native";
import { api } from "../src/api";
import { useSession } from "../src/session";

export default function Setup() {
  const { token } = useSession();
  const [status, setStatus] = useState<Record<string, unknown> | null>(null);
  useEffect(() => {
    api<{ integrations: Record<string, unknown> }>("status").then((data) => setStatus(data.integrations)).catch(() => undefined);
  }, [token]);
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Setup</Text>
      <Text style={styles.quiet}>These connections are optional. The journal, library, and card work without them.</Text>
      <Text>Email: {status?.email ? "configured" : "needs configuration"}</Text>
      <Text>Web push: {status?.push ? "configured" : "needs configuration"}</Text>
      <Text>Mentor: {status?.llm ? "configured" : "needs LLM_API_KEY, LLM_BASE_URL, and LLM_MODEL"}</Text>
      <Text style={styles.quiet}>Phone reminders use the delivery time in Settings. The server sends the same reminder through Expo when the daily dispatch runs. On Vercel Hobby that run is once a day at 04:00 UTC (08:00 in Asia/Dubai): a custom time is kept, and that day’s thought still goes out then. An exact clock time needs Vercel Pro, or another scheduler. A home-screen widget is added from the phone, not from this screen.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f7f3ec" },
  content: { padding: 24, paddingTop: 64, gap: 10 },
  title: { fontFamily: "CormorantGaramond_500Medium", fontSize: 36 },
  quiet: { color: "#7a6e64" },
});
