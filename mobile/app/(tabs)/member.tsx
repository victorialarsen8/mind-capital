import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Link } from "expo-router";
import { useSession } from "../../src/session";

export default function Member() {
  const { user } = useSession();
  if (!user) return null;
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.mark}>MC</Text>
        <View>
          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.quiet}>Member {user.memberNumber}</Text>
          <Text style={styles.quiet}>Member since {user.memberSince}</Text>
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
  mark: { width: 42, height: 42, borderRadius: 21, borderWidth: 1, borderColor: "rgba(42,36,32,0.2)", textAlign: "center", lineHeight: 40, fontFamily: "CormorantGaramond_500Medium", color: "#6e2433" },
  name: { fontFamily: "CormorantGaramond_500Medium", fontSize: 28 },
  quiet: { color: "#7a6e64" },
  hello: { color: "#7a6e64", marginVertical: 16 },
  row: { fontFamily: "CormorantGaramond_500Medium", fontSize: 24, paddingVertical: 10, borderTopWidth: 1, borderTopColor: "rgba(42,36,32,0.12)", color: "#2a2420" },
});
