import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text } from "react-native";
import { router } from "expo-router";
import { api } from "../src/api";
import { useSession } from "../src/session";

const CHOICES = [
  ["notification", "A daily reminder at 08:00"],
  ["widget", "A home-screen widget"],
  ["both", "Reminder and widget"],
  ["none", "Neither, for now"],
] as const;

export default function Onboarding() {
  const { token, refresh } = useSession();
  const [choice, setChoice] = useState<(typeof CHOICES)[number][0]>("notification");
  const [error, setError] = useState("");
  async function save() {
    try {
      await api("me/onboarding", { method: "POST", token, body: { timezone: "Asia/Dubai", deliveryTime: "08:00", profile: { deliveryChoice: choice } } });
      await refresh();
      router.replace("/today");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not save.");
    }
  }
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>How should the day arrive?</Text>
      <Text style={styles.quiet}>Delivery is 08:00, Asia/Dubai, until you change it in Settings. The widget is added from the home screen. This choice is not asked again.</Text>
      {CHOICES.map(([id, label]) => (
        <Pressable key={id} onPress={() => setChoice(id)}><Text style={[styles.choice, choice === id && styles.on]}>{label}</Text></Pressable>
      ))}
      {error ? <Text style={styles.on}>{error}</Text> : null}
      <Pressable onPress={() => void save()}><Text style={styles.link}>Enter the studio</Text></Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f3eee6" },
  content: { padding: 28, paddingTop: 80, gap: 12 },
  title: { fontFamily: "CormorantGaramond_500Medium", fontSize: 34 },
  quiet: { color: "#7a6e64" },
  choice: { fontSize: 18, paddingVertical: 6 },
  on: { color: "#6e2433" },
  link: { color: "#6e2433", marginTop: 12, borderBottomWidth: 1, borderBottomColor: "#b8956c", alignSelf: "flex-start" },
});
