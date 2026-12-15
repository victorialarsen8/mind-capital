import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { api } from "../../../src/api";
import { useSession } from "../../../src/session";

export default function ShelfItem() {
  const { kind, slug } = useLocalSearchParams<{ kind: string; slug: string }>();
  const { token } = useSession();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [plain, setPlain] = useState("");
  const [note, setNote] = useState("");
  useEffect(() => {
    const path = kind === "perspectives" ? `perspectives/${slug}` : kind === "cases" ? "cases" : `${kind}/${slug}`;
    api<Record<string, unknown>>(path, { token }).then((data) => {
      if (kind === "cases") {
        const item = ((data.cases as Record<string, string>[]) || []).find((entry) => entry.slug === slug);
        setTitle(item?.text || "");
        setBody(item?.caseStudy || "");
        return;
      }
      const record = (data[kind.slice(0, -1)] || data.model || data.book || data.thinker || data.perspective || data.challenge || data) as Record<string, unknown>;
      setTitle(String(record.name || record.title || record.text || slug));
      setBody(String(record.meaning || record.summary || record.bio || record.sideABody || record.prompt || record.body || ""));
      const words = record.plainWords as { meaning?: string; example?: string } | undefined;
      setPlain(words?.meaning && words.example ? `${words.meaning}\n\n${words.example}` : "");
    }).catch((reason: Error) => setBody(reason.message));
  }, [kind, slug, token]);
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{title}</Text>
      {plain ? <Text style={styles.body}>In plain words{"\n"}{plain}</Text> : null}
      <Text style={styles.body}>{body}</Text>
      {kind === "models" || kind === "perspectives" ? (
        <>
          <TextInput multiline placeholder={kind === "models" ? "The exercise" : "Your conclusion"} value={note} onChangeText={setNote} style={styles.input} />
          <Pressable onPress={() => void api(`${kind}/${slug}/${kind === "models" ? "exercise" : "conclusion"}`, { method: "POST", token, body: kind === "models" ? { response: note } : { conclusion: note } })}><Text style={styles.link}>Save</Text></Pressable>
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f7f3ec" },
  content: { padding: 24, paddingTop: 64, gap: 12 },
  title: { fontFamily: "CormorantGaramond_500Medium", fontSize: 32 },
  body: { fontSize: 16, lineHeight: 24 },
  input: { minHeight: 80, borderBottomWidth: 1, borderBottomColor: "rgba(42,36,32,0.2)" },
  link: { color: "#6e2433" },
});
