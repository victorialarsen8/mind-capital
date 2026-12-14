import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { api } from "../../src/api";
import { useSession } from "../../src/session";

const MODES = ["explain", "challenge", "devil", "business", "life", "debate", "socratic", "historical", "modern"];

export default function Mentor() {
  const { token } = useSession();
  const params = useLocalSearchParams<{ thoughtId?: string }>();
  const [mode, setMode] = useState("explain");
  const [retain, setRetain] = useState(false);
  const [includeJournal, setIncludeJournal] = useState(false);
  const [message, setMessage] = useState("");
  const [reply, setReply] = useState("");
  const [error, setError] = useState("");
  const [threads, setThreads] = useState<{ id: string; title: string }[]>([]);

  useEffect(() => {
    if (!token) return;
    api<{ threads: { id: string; title: string }[] }>("mentor", { token }).then((data) => setThreads(data.threads)).catch(() => undefined);
  }, [token]);

  async function send() {
    setError("");
    try {
      const data = await api<{ reply: string }>("mentor", {
        method: "POST",
        token,
        body: { mode, retain, includeJournal, thoughtId: params.thoughtId || "", message },
      });
      setReply(data.reply);
      setMessage("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The mentor is not available.");
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Mentor</Text>
      <Text style={styles.quiet}>The mentor answers only when an API key is configured. Journal context is included only if you allow it for this message.</Text>
      <View style={styles.modes}>
        {MODES.map((item) => (
          <Pressable key={item} onPress={() => setMode(item)}><Text style={[styles.mode, mode === item && styles.modeOn]}>{item}</Text></Pressable>
        ))}
      </View>
      <View style={styles.row}><Text>Keep this conversation</Text><Switch value={retain} onValueChange={setRetain} /></View>
      <View style={styles.row}><Text>Include my journal note</Text><Switch value={includeJournal} onValueChange={setIncludeJournal} /></View>
      <TextInput multiline placeholder="A point, or a question" value={message} onChangeText={setMessage} style={styles.input} />
      <Pressable onPress={() => void send()}><Text style={styles.link}>Send</Text></Pressable>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {reply ? <Text style={styles.reply}>{reply}</Text> : null}
      {threads.map((thread) => <Text key={thread.id} style={styles.quiet}>{thread.title}</Text>)}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f7f3ec" },
  content: { padding: 24, paddingTop: 64, gap: 12 },
  title: { fontFamily: "CormorantGaramond_500Medium", fontSize: 36 },
  quiet: { color: "#7a6e64" },
  modes: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  mode: { color: "#7a6e64", paddingVertical: 4 },
  modeOn: { color: "#6e2433", borderBottomWidth: 1, borderBottomColor: "#b8956c" },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  input: { minHeight: 90, borderBottomWidth: 1, borderBottomColor: "rgba(42,36,32,0.2)" },
  link: { color: "#6e2433" },
  error: { color: "#6e2433" },
  reply: { fontSize: 16, lineHeight: 24 },
});
