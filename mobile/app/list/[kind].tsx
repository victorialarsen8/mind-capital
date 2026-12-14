import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text } from "react-native";
import { Link, useLocalSearchParams } from "expo-router";
import { api } from "../../src/api";

export default function ListShelf() {
  const { kind } = useLocalSearchParams<{ kind: string }>();
  const [rows, setRows] = useState<{ id: string; title: string; href: string }[]>([]);
  useEffect(() => {
    const path = kind === "themes" ? "themes" : kind === "cases" ? "cases" : kind;
    api<Record<string, unknown[]>>(path).then((data) => {
      const list = (data[kind] || data.themes || data.cases || data.perspectives || []) as Record<string, string>[];
      setRows(list.map((item) => ({
        id: item.id || item.slug,
        title: item.name || item.title || item.text || item.slug,
        href: kind === "themes" ? "/library" : `/shelf/${kind}/${item.slug}`,
      })));
    }).catch(() => setRows([]));
  }, [kind]);
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{kind}</Text>
      {rows.map((row) => <Link key={row.id} href={row.href as never} style={styles.row}>{row.title}</Link>)}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f7f3ec" },
  content: { padding: 24, paddingTop: 64 },
  title: { fontFamily: "CormorantGaramond_500Medium", fontSize: 32, marginBottom: 8, textTransform: "capitalize" },
  row: { paddingVertical: 10, borderTopWidth: 1, borderTopColor: "rgba(42,36,32,0.12)", color: "#2a2420", fontSize: 18 },
});
