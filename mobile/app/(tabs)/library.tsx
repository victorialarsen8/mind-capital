import { ScrollView, StyleSheet, Text } from "react-native";
import { Link } from "expo-router";

const SHELVES = [
  ["themes", "Themes"],
  ["thinkers", "Thinkers"],
  ["models", "Models"],
  ["books", "Books"],
  ["perspectives", "Perspectives"],
  ["challenges", "Challenges"],
  ["cases", "Case studies"],
  ["archive", "Past thoughts"],
];

export default function Library() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Library</Text>
      {SHELVES.map(([kind, label]) => (
        <Link key={kind} href={kind === "archive" ? "/archive" : `/list/${kind}`} style={styles.row}>{label}</Link>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f7f3ec" },
  content: { padding: 24, paddingTop: 64 },
  title: { fontFamily: "CormorantGaramond_500Medium", fontSize: 36, marginBottom: 12 },
  row: { fontFamily: "CormorantGaramond_500Medium", fontSize: 26, paddingVertical: 12, borderTopWidth: 1, borderTopColor: "rgba(42,36,32,0.12)", color: "#2a2420" },
});
