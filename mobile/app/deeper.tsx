import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { api } from "../src/api";
import { useSession } from "../src/session";

export default function Deeper() {
  const { token } = useSession();
  const { date } = useLocalSearchParams<{ date?: string }>();
  const [sections, setSections] = useState<{ title: string; body: string }[]>([]);
  const [quote, setQuote] = useState("");
  useEffect(() => {
    if (!token) return;
    api<Record<string, unknown>>(`today?date=${date || ""}`, { token }).then((daily) => {
      const thought = daily.thought as { text: string; plainWords?: { meaning: string; example: string }; goDeeper: Record<string, unknown> };
      setQuote(thought.text);
      const deeper = thought.goDeeper;
      const readings = (deeper.readings as { title: string; author: string; note: string }[]).map((item) => `${item.title}, ${item.author}. ${item.note}`).join("\n");
      const sources = (deeper.sources as { label: string; detail: string }[]).map((item) => `${item.label}. ${item.detail}`).join("\n");
      const plain = thought.plainWords?.meaning && thought.plainWords.example
        ? [["In plain words", `${thought.plainWords.meaning}\n\n${thought.plainWords.example}`] as [string, string]]
        : [];
      setSections([
        ...plain,
        ["Origin", String(deeper.origin)],
        ["The thinker", String(deeper.aboutThinker)],
        ["The idea", String(deeper.theory)],
        ["In business", String(deeper.businessExample)],
        ["In a life", String(deeper.personalExample)],
        ["A case", String(deeper.caseStudy)],
        ["The other side", String(deeper.opposing)],
        ["Limits", String(deeper.limitations)],
        ["In practice", (deeper.applications as string[]).join("\n")],
        ["Further reading", readings],
        ["Sources", sources],
      ].map(([title, body]) => ({ title, body })));
    }).catch(() => undefined);
  }, [token, date]);
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.quote}>{quote}</Text>
      {sections.map((section) => (
        <Text key={section.title} style={styles.block}><Text style={styles.heading}>{section.title}{"\n"}</Text>{section.body}</Text>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f7f3ec" },
  content: { padding: 24, paddingTop: 64, gap: 18 },
  quote: { fontFamily: "CormorantGaramond_500Medium", fontSize: 28, lineHeight: 34 },
  heading: { fontFamily: "CormorantGaramond_500Medium", fontSize: 22 },
  block: { fontSize: 16, lineHeight: 24, borderTopWidth: 1, borderTopColor: "rgba(42,36,32,0.12)", paddingTop: 12 },
});
