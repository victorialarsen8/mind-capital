import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput } from "react-native";
import { Link } from "expo-router";
import { api } from "../../src/api";
import { useSession } from "../../src/session";

type Entry = { id: string; localDate: string; questionResponse: string; observations: string; tags: string[] };

export default function Journal() {
  const { token } = useSession();
  const [q, setQ] = useState("");
  const [entries, setEntries] = useState<Entry[]>([]);
  useEffect(() => {
    if (!token) return;
    api<{ entries: Entry[] }>(`journal?q=${encodeURIComponent(q)}`, { token }).then((data) => setEntries(data.entries)).catch(() => setEntries([]));
  }, [token, q]);
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Journal</Text>
      <TextInput placeholder="Search" value={q} onChangeText={setQ} style={styles.input} />
      <Link href="/journal/edit" style={styles.link}>New note</Link>
      {entries.map((entry) => (
        <Link key={entry.id} href={`/journal/edit?id=${entry.id}`} style={styles.item}>
          <Text style={styles.date}>{entry.localDate || "Undated"}</Text>
          <Text>{(entry.questionResponse || entry.observations || "Empty note").slice(0, 140)}</Text>
          <Text style={styles.tags}>{entry.tags.join(" · ")}</Text>
        </Link>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f7f3ec" },
  content: { padding: 24, paddingTop: 64, gap: 12 },
  title: { fontFamily: "CormorantGaramond_500Medium", fontSize: 36 },
  input: { borderBottomWidth: 1, borderBottomColor: "rgba(42,36,32,0.2)", paddingVertical: 8 },
  link: { color: "#6e2433" },
  item: { borderTopWidth: 1, borderTopColor: "rgba(42,36,32,0.12)", paddingVertical: 10 },
  date: { color: "#7a6e64", marginBottom: 4 },
  tags: { color: "#7a6e64", marginTop: 4 },
});
