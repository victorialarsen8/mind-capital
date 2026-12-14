import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text } from "react-native";
import { api } from "../src/api";
import { useSession } from "../src/session";

export default function Saved() {
  const { token } = useSession();
  const [items, setItems] = useState<{ id: string; contentType: string; contentId: string }[]>([]);
  useEffect(() => {
    if (!token) return;
    api<{ bookmarks: { id: string; contentType: string; contentId: string }[] }>("bookmarks", { token }).then((data) => setItems(data.bookmarks)).catch(() => undefined);
  }, [token]);
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Saved</Text>
      {items.length === 0 ? <Text style={styles.quiet}>Nothing saved yet.</Text> : null}
      {items.map((item) => <Text key={item.id} style={styles.row}>{item.contentType}</Text>)}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f7f3ec" },
  content: { padding: 24, paddingTop: 64 },
  title: { fontFamily: "CormorantGaramond_500Medium", fontSize: 36, marginBottom: 12 },
  quiet: { color: "#7a6e64" },
  row: { paddingVertical: 8, borderTopWidth: 1, borderTopColor: "rgba(42,36,32,0.12)" },
});
