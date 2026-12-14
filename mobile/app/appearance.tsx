import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { api } from "../src/api";
import { useSession } from "../src/session";
import { WidgetFace } from "../src/WidgetFace";

type Look = { id: string; name: string; description: string; light: { cardFront: string; cardFrontInk: string; cardFrontMuted: string } };

export default function Appearance() {
  const { token, user, refresh } = useSession();
  const [themes, setThemes] = useState<Look[]>([]);
  const [selected, setSelected] = useState(user?.profile.cardTheme || "private-invitation");
  useEffect(() => {
    api<{ themes: Look[] }>("appearance").then((data) => setThemes(data.themes)).catch(() => undefined);
  }, []);
  const look = themes.find((item) => item.id === selected) || themes[0];
  async function save() {
    if (!token) return;
    await api("me", { method: "PATCH", token, body: { cardTheme: selected } });
    await refresh();
    router.replace("/today");
  }
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Appearance</Text>
      {look ? (
        <WidgetFace payload={{ quote: "Learning without thought is labour lost.", author: "Confucius", front: look.light.cardFront, ink: look.light.cardFrontInk, muted: look.light.cardFrontMuted, next: "" }} />
      ) : null}
      <Text style={styles.quiet}>This is the home-screen widget, in the face you are choosing. On the phone: touch and hold the home screen, choose Widgets, then Mind Capital.</Text>
      {themes.map((theme) => (
        <Pressable key={theme.id} onPress={() => setSelected(theme.id)} style={styles.option}>
          <View style={[styles.swatch, { backgroundColor: theme.light.cardFront }]} />
          <View>
            <Text style={styles.name}>{theme.name}{theme.id === selected ? "  ·" : ""}</Text>
            <Text style={styles.quiet}>{theme.description}</Text>
          </View>
        </Pressable>
      ))}
      <Pressable onPress={() => void save()}><Text style={styles.link}>Save appearance</Text></Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f7f3ec" },
  content: { padding: 24, paddingTop: 64, gap: 12 },
  title: { fontFamily: "CormorantGaramond_500Medium", fontSize: 36 },
  quiet: { color: "#7a6e64" },
  option: { flexDirection: "row", gap: 12, alignItems: "center", paddingVertical: 6 },
  swatch: { width: 36, height: 48, borderRadius: 2 },
  name: { fontFamily: "CormorantGaramond_500Medium", fontSize: 22 },
  link: { color: "#6e2433", marginTop: 8 },
});
