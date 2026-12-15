import { useEffect, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { API_URL, api } from "../src/api";
import { useSession } from "../src/session";
import { WidgetFace } from "../src/WidgetFace";

type Look = { id: string; name: string; description: string; light: { cardFront: string; cardFrontInk: string; cardFrontMuted: string } };

export default function Appearance() {
  const { token, user, refresh } = useSession();
  const [themes, setThemes] = useState<Look[]>([]);
  const [selected, setSelected] = useState(user?.profile.cardTheme || "private-invitation");
  const [font, setFont] = useState(user?.profile.fontStyle || "classic");
  const [size, setSize] = useState(user?.profile.textSize || "standard");
  const [finish, setFinish] = useState(user?.profile.cardFinish || "gold");
  const [bg, setBg] = useState(user?.profile.cardBackground || "default");
  const [bgNote, setBgNote] = useState("");
  useEffect(() => {
    api<{ themes: Look[] }>("appearance").then((data) => setThemes(data.themes)).catch(() => undefined);
  }, []);
  const look = themes.find((item) => item.id === selected) || themes[0];
  async function pickBackground() {
    if (!token) return;
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return;
    const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.35, base64: true });
    const data = picked.canceled ? "" : picked.assets[0]?.base64 || "";
    if (!data) return;
    const response = await fetch(`${API_URL}/api/background`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ mime: "image/jpeg", data }),
    });
    if (!response.ok) {
      setBgNote("Choose a smaller image.");
      return;
    }
    setBg("own");
    setBgNote("");
    await refresh();
  }

  async function clearBackground() {
    if (!token) return;
    await fetch(`${API_URL}/api/background`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
    setBg("default");
    await refresh();
  }

  async function save() {
    if (!token) return;
    await api("me", { method: "PATCH", token, body: { cardTheme: selected, profile: { fontStyle: font, textSize: size, cardFinish: finish, cardBackground: bg } } });
    await refresh();
    router.replace("/today");
  }
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Appearance</Text>
      {look ? (
        <WidgetFace payload={{ quote: "Learning without thought is labour lost.", author: "Confucius", front: look.light.cardFront, ink: look.light.cardFrontInk, muted: look.light.cardFrontMuted, next: "" }} />
      ) : null}
      <Text style={styles.quiet}>Add the Mind Capital widget from your home screen.</Text>
      <Choice label="Font style" value={font} options={[["classic", "Classic serif"], ["modern", "Modern serif"], ["clean", "Clean sans"]]} onChange={(id) => setFont(id as typeof font)} />
      <Choice label="Text size" value={size} options={[["small", "Small"], ["standard", "Standard"], ["large", "Large"]]} onChange={(id) => setSize(id as typeof size)} />
      <Choice label="Card finish" value={finish} options={[["gold", "Gold border"], ["line", "Fine line"], ["none", "None"]]} onChange={(id) => setFinish(id as typeof finish)} />
      <Choice label="Background" value={bg} options={[["default", "Default"], ["own", "Your own image"]]} onChange={(id) => setBg(id as typeof bg)} />
      {bg === "own" ? (
        <View style={{ gap: 8 }}>
          {user?.hasBackground && token ? <Image source={{ uri: `${API_URL}/api/background`, headers: { Authorization: `Bearer ${token}` } }} style={{ height: 80, borderRadius: 4 }} /> : null}
          <Pressable onPress={() => void pickBackground()}><Text style={styles.link}>{user?.hasBackground ? "Change image" : "Choose an image"}</Text></Pressable>
          <Pressable onPress={() => void clearBackground()}><Text style={styles.link}>Remove</Text></Pressable>
          {bgNote ? <Text style={styles.quiet}>{bgNote}</Text> : null}
        </View>
      ) : null}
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

function Choice({ label, value, options, onChange }: { label: string; value: string; options: [string, string][]; onChange: (id: string) => void }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={styles.quiet}>{label}</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {options.map(([id, name]) => (
          <Pressable key={id} onPress={() => onChange(id)}><Text style={{ color: id === value ? "#6e2433" : "#7a6e64" }}>{name}</Text></Pressable>
        ))}
      </View>
    </View>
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
