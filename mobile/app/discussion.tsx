import { useCallback, useEffect, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { API_URL, api } from "../src/api";
import { useSession } from "../src/session";

type Post = { id: string; userId: string; name: string; hasPhoto: boolean; body: string; createdAt: string; mine: boolean };

export default function DiscussionScreen() {
  const { thoughtId, date } = useLocalSearchParams<{ thoughtId?: string; date?: string }>();
  const { token } = useSession();
  const [posts, setPosts] = useState<Post[]>([]);
  const [draft, setDraft] = useState("");
  const [menu, setMenu] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [reporting, setReporting] = useState<string | null>(null);
  const [note, setNote] = useState("");

  const load = useCallback(async () => {
    if (!token || !thoughtId) return;
    const data = await api<{ posts: Post[] }>(`discussion?thoughtId=${encodeURIComponent(thoughtId)}&date=${encodeURIComponent(date || "")}`, { token });
    setPosts(data.posts);
  }, [token, thoughtId, date]);

  useEffect(() => {
    load().catch(() => undefined);
  }, [load]);

  async function send() {
    if (!token || !thoughtId) return;
    try {
      const data = await api<{ posts: Post[] }>("discussion", { method: "POST", token, body: { thoughtId, localDate: date || "", body: draft } });
      setDraft("");
      setNote("");
      setPosts(data.posts);
    } catch (error) {
      setNote(error instanceof Error ? error.message : "That note could not be posted.");
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Today&apos;s discussion</Text>
      {posts.length === 0 ? <Text style={styles.quiet}>No notes yet.</Text> : null}
      {posts.map((post) => (
        <View key={post.id} style={styles.note}>
          {post.hasPhoto && token ? (
            <Image source={{ uri: `${API_URL}/api/avatar/${post.userId}`, headers: { Authorization: `Bearer ${token}` } }} style={styles.photo} />
          ) : (
            <View style={styles.initial}><Text style={styles.letter}>{(post.name[0] || "M").toUpperCase()}</Text></View>
          )}
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{post.name}</Text>
            <Text style={styles.body}>{post.body}</Text>
          </View>
          <Pressable onPress={() => setMenu(menu === post.id ? null : post.id)} accessibilityLabel="Note actions"><Text style={styles.more}>…</Text></Pressable>
          {menu === post.id ? (
            <View style={styles.menu}>
              {post.mine ? (
                <Pressable onPress={() => { setMenu(null); void api(`discussion/${post.id}`, { method: "DELETE", token }).then(load); }}><Text>Delete</Text></Pressable>
              ) : (
                <>
                  <Pressable onPress={() => { setReporting(post.id); setMenu(null); }}><Text>Report</Text></Pressable>
                  <Pressable onPress={() => { setMenu(null); void api("blocks", { method: "POST", token, body: { userId: post.userId } }).then(load); }}><Text>Block</Text></Pressable>
                </>
              )}
            </View>
          ) : null}
          {reporting === post.id ? (
            <View style={styles.report}>
              <TextInput value={reason} onChangeText={setReason} placeholder="Reason" style={styles.input} />
              <Pressable onPress={() => { void api(`discussion/${post.id}/report`, { method: "POST", token, body: { reason } }).then(() => { setReporting(null); setReason(""); setNote("Reported."); }); }}><Text style={styles.link}>Send</Text></Pressable>
            </View>
          ) : null}
        </View>
      ))}
      <TextInput value={draft} onChangeText={setDraft} placeholder="A note" multiline style={styles.compose} />
      <Pressable onPress={() => void send()}><Text style={styles.link}>Post</Text></Pressable>
      {note ? <Text style={styles.quiet}>{note}</Text> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f7f3ec" },
  content: { padding: 24, paddingTop: 64, gap: 14 },
  title: { fontFamily: "CormorantGaramond_500Medium", fontSize: 36 },
  quiet: { color: "#7a6e64" },
  note: { flexDirection: "row", gap: 10, alignItems: "flex-start", flexWrap: "wrap" },
  photo: { width: 36, height: 36, borderRadius: 18 },
  initial: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, borderColor: "rgba(42,36,32,0.2)", alignItems: "center", justifyContent: "center" },
  letter: { fontFamily: "CormorantGaramond_500Medium", color: "#6e2433" },
  name: { fontFamily: "Inter_500Medium" },
  body: { marginTop: 2, lineHeight: 22 },
  more: { fontSize: 20, color: "#7a6e64", paddingHorizontal: 6 },
  menu: { position: "absolute", right: 0, top: 28, backgroundColor: "#fbf8f2", borderWidth: 1, borderColor: "rgba(42,36,32,0.12)", padding: 10, gap: 8 },
  report: { width: "100%", gap: 6 },
  input: { borderBottomWidth: 1, borderBottomColor: "rgba(42,36,32,0.2)", paddingVertical: 8 },
  compose: { borderBottomWidth: 1, borderBottomColor: "rgba(42,36,32,0.2)", minHeight: 72, textAlignVertical: "top" },
  link: { color: "#6e2433" },
});
