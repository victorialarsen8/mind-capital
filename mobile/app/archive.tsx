import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text } from "react-native";
import { Link } from "expo-router";
import { api } from "../src/api";
import { useSession } from "../src/session";

export default function Archive() {
  const { token } = useSession();
  const [dates, setDates] = useState<{ date: string; open: boolean }[]>([]);
  useEffect(() => {
    if (!token) return;
    api<{ dates: { date: string; open: boolean }[] }>("archive", { token }).then((data) => setDates(data.dates.filter((item) => item.open))).catch(() => undefined);
  }, [token]);
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Past thoughts</Text>
      <Text style={styles.quiet}>A day opens as the same card.</Text>
      {dates.map((item) => <Link key={item.date} href={`/today?date=${item.date}`} style={styles.row}>{item.date}</Link>)}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f7f3ec" },
  content: { padding: 24, paddingTop: 64 },
  title: { fontFamily: "CormorantGaramond_500Medium", fontSize: 36 },
  quiet: { color: "#7a6e64", marginBottom: 12 },
  row: { paddingVertical: 6, color: "#2a2420" },
});
