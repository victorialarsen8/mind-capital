import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text } from "react-native";
import { api } from "../src/api";
import { useSession } from "../src/session";

export default function Reviews() {
  const { token } = useSession();
  const [reviews, setReviews] = useState<{ id: string; period: string; periodKey: string }[]>([]);
  const [note, setNote] = useState("");
  useEffect(() => {
    if (!token) return;
    api<{ reviews: { id: string; period: string; periodKey: string }[] }>("reviews", { token }).then((data) => setReviews(data.reviews)).catch(() => undefined);
  }, [token]);
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Reviews</Text>
      <Pressable onPress={() => void api("reviews", { method: "POST", token, body: { period: "week" } }).then(() => setNote("This week's review is written.")).catch((reason: Error) => setNote(reason.message))}><Text style={styles.link}>Write this week</Text></Pressable>
      {note ? <Text>{note}</Text> : null}
      {reviews.map((review) => <Text key={review.id} style={styles.row}>{review.period} {review.periodKey}</Text>)}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f7f3ec" },
  content: { padding: 24, paddingTop: 64, gap: 10 },
  title: { fontFamily: "CormorantGaramond_500Medium", fontSize: 36 },
  link: { color: "#6e2433" },
  row: { paddingVertical: 8 },
});
