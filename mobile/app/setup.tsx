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
      <Text>Email: {status?.email ? "Connected" : "Not connected yet"}</Text>
      <Text>Reminders: {status?.push ? "Connected" : "Not connected yet"}</Text>
      <Text>Mentor: {status?.llm ? "Available" : "Not available yet"}</Text>
      <Text style={styles.quiet}>The morning note arrives once a day. Add the Mind Capital widget from your home screen.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f7f3ec" },
  content: { padding: 24, paddingTop: 64, gap: 10 },
  title: { fontFamily: "CormorantGaramond_500Medium", fontSize: 36 },
  quiet: { color: "#7a6e64" },
});
