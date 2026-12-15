import { useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Link } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { API_URL } from "../../src/api";
import { useSession } from "../../src/session";

export default function Member() {
  const { user, token, refresh } = useSession();
  const [note, setNote] = useState("");
  if (!user) return null;
  const letter = (user.name.trim().charAt(0) || "M").toUpperCase();

  async function choose() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted || !token) return;
    const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsEditing: true, aspect: [1, 1], quality: 0.45, base64: true });
    const data = picked.canceled ? "" : picked.assets[0]?.base64 || "";
    if (!data) return;
    const response = await fetch(`${API_URL}/api/avatar`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ mime: "image/jpeg", data }),
    });
    if (!response.ok) {
      setNote("Choose a smaller photograph.");
      return;
    }
    setNote("");
    await refresh();
  }

  async function remove() {
    if (!token) return;
    await fetch(`${API_URL}/api/avatar`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
    await refresh();
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        {user.hasPhoto && token ? (
          <Image source={{ uri: `${API_URL}/api/avatar`, headers: { Authorization: `Bearer ${token}` } }} style={styles.photo} />
        ) : (
          <View style={styles.initial}><Text style={styles.letter}>{letter}</Text></View>
        )}
        <View>
          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.quiet}>Member {user.memberNumber}</Text>
          <Text style={styles.quiet}>Member since {user.memberSince}</Text>
          <View style={styles.photoLinks}>
            <Pressable onPress={() => void choose()}><Text style={styles.link}>{user.hasPhoto ? "Change photograph" : "Add a photograph"}</Text></Pressable>
            {user.hasPhoto ? <Pressable onPress={() => void remove()}><Text style={styles.link}>Remove</Text></Pressable> : null}
          </View>
          {note ? <Text style={styles.quiet}>{note}</Text> : null}
        </View>
      </View>
      <Text style={styles.hello}>{user.greeting}</Text>
      <Link href="/appearance" style={styles.row}>Appearance</Link>
      <Link href="/saved" style={styles.row}>Saved</Link>
      <Link href="/reviews" style={styles.row}>Reviews</Link>
      <Link href="/settings" style={styles.row}>Settings</Link>
      <Link href="/setup" style={styles.row}>Setup</Link>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f7f3ec" },
  content: { padding: 24, paddingTop: 64 },
  card: { flexDirection: "row", gap: 14, alignItems: "center", paddingVertical: 8 },
  photo: { width: 56, height: 56, borderRadius: 28 },
  initial: { width: 56, height: 56, borderRadius: 28, borderWidth: 1, borderColor: "rgba(42,36,32,0.2)", alignItems: "center", justifyContent: "center" },
  letter: { fontFamily: "CormorantGaramond_500Medium", fontSize: 24, color: "#6e2433" },
  photoLinks: { flexDirection: "row", gap: 14, marginTop: 6 },
  link: { color: "#6e2433" },
  name: { fontFamily: "CormorantGaramond_500Medium", fontSize: 28 },
  quiet: { color: "#7a6e64" },
  hello: { color: "#7a6e64", marginVertical: 16 },
  row: { fontFamily: "CormorantGaramond_500Medium", fontSize: 24, paddingVertical: 10, borderTopWidth: 1, borderTopColor: "rgba(42,36,32,0.12)", color: "#2a2420" },
});
