import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput } from "react-native";
import * as Notifications from "expo-notifications";
import { api } from "../src/api";
import { useSession } from "../src/session";

const CHOICES = [
  ["notification", "A daily reminder"],
  ["widget", "A home-screen widget"],
  ["both", "Reminder and widget"],
  ["none", "Neither"],
] as const;

export default function Settings() {
  const { token, user, refresh, signOut } = useSession();
  const [choice, setChoice] = useState(user?.profile.deliveryChoice || "notification");
  const [time, setTime] = useState(user?.deliveryTime || "08:00");
  const [note, setNote] = useState("");

  async function save() {
    if (!token) return;
    await api("me", { method: "PATCH", token, body: { deliveryTime: time, profile: { deliveryChoice: choice } } });
    if (choice === "notification" || choice === "both") {
      const permission = await Notifications.requestPermissionsAsync();
      if (permission.granted) {
        const device = await Notifications.getExpoPushTokenAsync().catch(() => null);
        if (device?.data) await api("push/expo", { method: "POST", token, body: { token: device.data, platform: "expo" } }).catch(() => undefined);
      }
    }
    await refresh();
    setNote("Saved. The reminder uses this time. The widget is added from the home screen, not from here.");
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Settings</Text>
      <Text style={styles.quiet}>How should the daily thought arrive? There is no further prompt after this.</Text>
      {CHOICES.map(([id, label]) => (
        <Pressable key={id} onPress={() => setChoice(id)}><Text style={[styles.choice, choice === id && styles.on]}>{label}</Text></Pressable>
      ))}
      <TextInput value={time} onChangeText={setTime} style={styles.input} />
      <Text style={styles.quiet}>On iPhone, touch and hold the Home Screen, tap +, and search for Mind Capital. On Android, touch and hold the Home Screen, then Widgets. The widget shows today's thought in the appearance you chose, and opens the card.</Text>
      <Pressable onPress={() => void save()}><Text style={styles.link}>Save</Text></Pressable>
      {note ? <Text>{note}</Text> : null}
      <Pressable onPress={() => void signOut()}><Text style={styles.quiet}>Sign out</Text></Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f7f3ec" },
  content: { padding: 24, paddingTop: 64, gap: 10 },
  title: { fontFamily: "CormorantGaramond_500Medium", fontSize: 36 },
  quiet: { color: "#7a6e64" },
  choice: { fontSize: 18, paddingVertical: 4 },
  on: { color: "#6e2433", borderBottomWidth: 1, borderBottomColor: "#b8956c", alignSelf: "flex-start" },
  input: { borderBottomWidth: 1, borderBottomColor: "rgba(42,36,32,0.2)", paddingVertical: 8 },
  link: { color: "#6e2433" },
});
