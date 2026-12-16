import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Link, useLocalSearchParams } from "expo-router";
import { api } from "../../src/api";

type Row = { id: string; title: string; href: string; search: string; forYou: boolean };

function haystack(item: Record<string, unknown>) {
  return [
    item.name, item.title, item.text, item.blurb, item.epithet, item.bio, item.summary,
    item.meaning, item.prompt, item.body, item.authors, item.region, item.subtopics,
    item.domains, item.themes, item.sideATitle, item.sideBTitle,
  ].flatMap((part) => (Array.isArray(part) ? part : part == null ? [] : [String(part)])).join("\n").toLowerCase();
}

export default function ListShelf() {
  const { kind } = useLocalSearchParams<{ kind: string }>();
  const [rows, setRows] = useState<Row[]>([]);
  const [q, setQ] = useState("");
  const [limit, setLimit] = useState(24);
  useEffect(() => {
    const path = kind === "themes" ? "themes" : kind === "cases" ? "cases" : kind;
    api<Record<string, unknown[]>>(path).then((data) => {
      const list = (data[kind] || data.themes || data.cases || data.perspectives || []) as Record<string, string>[];
      setRows(list.map((item) => ({
        id: String(item.id || item.slug),
        title: String(item.name || item.title || item.text || item.slug),
        href: kind === "themes" ? "/library" : `/shelf/${kind}/${item.slug}`,
        search: haystack(item),
        forYou: Boolean(item.forYou),
      })));
    }).catch(() => setRows([]));
  }, [kind]);
  const needle = q.trim().toLowerCase();
  const matched = needle ? rows.filter((row) => row.search.includes(needle)) : rows;
  const shown = matched.slice(0, limit);
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{kind}</Text>
      <View style={styles.search}>
        <TextInput value={q} onChangeText={setQ} placeholder="Search" style={styles.input} autoCapitalize="none" autoCorrect={false} returnKeyType="search" />
        {q ? <Pressable onPress={() => setQ("")} accessibilityLabel="Clear search"><Text style={styles.clear}>×</Text></Pressable> : null}
      </View>
      {needle && shown.length === 0 ? <Text style={styles.empty}>No matches</Text> : null}
      {shown.map((row) => (
        <Link key={row.id} href={row.href as never} style={styles.row}>
          {row.forYou ? <Text style={styles.forYou}>For you{"\n"}</Text> : null}
          {row.title}
        </Link>
      ))}
      {matched.length > shown.length ? <Pressable onPress={() => setLimit((value) => value + 24)}><Text style={styles.empty}>More</Text></Pressable> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f7f3ec" },
  content: { padding: 24, paddingTop: 64 },
  title: { fontFamily: "CormorantGaramond_500Medium", fontSize: 32, marginBottom: 8, textTransform: "capitalize" },
  search: { flexDirection: "row", alignItems: "center", borderBottomWidth: 1, borderBottomColor: "rgba(42,36,32,0.2)", marginBottom: 12 },
  input: { flex: 1, paddingVertical: 10, fontFamily: "Inter_400Regular" },
  clear: { fontSize: 22, color: "#7a6e64", paddingHorizontal: 8 },
  empty: { fontFamily: "CormorantGaramond_500Medium", fontSize: 22, color: "#7a6e64", marginVertical: 12 },
  row: { paddingVertical: 10, borderTopWidth: 1, borderTopColor: "rgba(42,36,32,0.12)", color: "#2a2420", fontSize: 18 },
  forYou: { color: "#7a6e64", fontSize: 12, letterSpacing: 0.4 },
});
