import { createElement, useCallback, useEffect, useState } from "react";
import { Image, Modal, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import * as Notifications from "expo-notifications";
import * as Sharing from "expo-sharing";
import { captureRef } from "react-native-view-shot";
import { useRef } from "react";
import { API_URL, api } from "../../src/api";
import { FlipCard } from "../../src/FlipCard";
import { useSession } from "../../src/session";
import { publishWidget } from "../../src/widget-sync";

type Tokens = { page: string; pageEnd: string; cardFront: string; cardFrontInk: string; cardFrontMuted: string; cardBack: string; cardBackInk: string; cardBackMuted: string; accent: string; line: string };
type Look = { id: string; name: string; ornament: string; artwork: string | null; light: Tokens; dark: Tokens };

export default function Today() {
  const { token, user } = useSession();
  const params = useLocalSearchParams<{ date?: string }>();
  const shot = useRef<never>(null);
  const [look, setLook] = useState<Look | null>(null);
  const [daily, setDaily] = useState<Record<string, unknown> | null>(null);
  const [menu, setMenu] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!token || !user) return;
    const [appearance, today] = await Promise.all([
      api<{ themes: Look[] }>("appearance"),
      api<Record<string, unknown>>(`today${params.date ? `?date=${params.date}` : ""}`, { token }),
    ]);
    const chosen = appearance.themes.find((item) => item.id === user.profile.cardTheme) || appearance.themes[0];
    setLook(chosen);
    setDaily(today);
    const face = user.theme === "dark" ? chosen.dark : chosen.light;
    const thought = today.thought as { text: string; attribution?: string };
    const next = new Date();
    const [hour, minute] = (user.deliveryTime || "08:00").split(":").map(Number);
    next.setHours(hour || 8, minute || 0, 0, 0);
    if (next.getTime() <= Date.now()) next.setDate(next.getDate() + 1);
    await publishWidget({
      quote: thought.text,
      author: thought.attribution || "Mind Capital",
      front: face.cardFront,
      ink: face.cardFrontInk,
      muted: face.cardFrontMuted,
      next: next.toISOString(),
    });
    await schedule(user.profile.deliveryChoice, user.deliveryTime, thought.attribution || "Mind Capital");
  }, [token, user, params.date]);

  useEffect(() => {
    load().catch((reason: Error) => setError(reason.message));
  }, [load]);

  if (!look || !daily) {
    return <View style={styles.screen}><Text style={styles.quiet}>{error || "Preparing today's card."}</Text></View>;
  }
  const face = user?.theme === "dark" ? look.dark : look.light;
  const fontStyle = user?.profile.fontStyle || "classic";
  const textSize = user?.profile.textSize || "standard";
  const cardFinish = user?.profile.cardFinish || "gold";
  const quoteSize = textSize === "small" ? 26 : textSize === "large" ? 40 : 32;
  const quoteFont = fontStyle === "clean" ? "Inter_500Medium" : fontStyle === "modern" ? "Georgia" : "CormorantGaramond_500Medium";
  const borderColor = cardFinish === "none" ? "transparent" : cardFinish === "gold" ? face.accent : face.line;
  const thought = daily.thought as { id: string; text: string; attribution?: string; sourceDetail?: string; quoteType?: string; subtopic?: string };
  const edition = String(daily.edition || "");
  const dateLabel = String(daily.dateLabel || "");
  const themeName = (daily.theme as { name?: string } | null)?.name || "";

  async function shareCard() {
    try {
      const uri = await captureRef(shot.current as never, { format: "png", quality: 1 });
      await Sharing.shareAsync(uri);
    } catch {
      setError("The card image could not be shared from this device.");
    }
  }

  return (
    <View style={[styles.screen, { backgroundColor: face.page }]}>
      {user?.hasBackground && user.profile.cardBackground === "own" && token ? (
        <Image source={{ uri: `${API_URL}/api/background`, headers: { Authorization: `Bearer ${token}` } }} style={[styles.art, { opacity: 0.45 }]} blurRadius={12} />
      ) : null}
      {look.artwork && !(user?.hasBackground && user.profile.cardBackground === "own") ? <Ground uri={`${API_URL}${look.artwork}`} /> : null}
      <FlipCard
        front={
          <View ref={shot as never} collapsable={false} style={[styles.card, { backgroundColor: face.cardFront, borderColor }]}>
            {look.ornament === "greek-key" ? <Key /> : null}
            <Image source={require("../../assets/monogram-ivory.png")} style={styles.crest} />
            <Text style={[styles.meta, { color: face.cardFrontMuted }]}>{edition}   {dateLabel}</Text>
            <Text style={[styles.quote, { color: face.cardFrontInk, fontFamily: quoteFont, fontSize: quoteSize, lineHeight: quoteSize + 6 }]}>{thought.text}</Text>
            {look.ornament !== "none" && look.ornament !== "greek-key" ? <View style={[styles.rule, { backgroundColor: face.accent }]} /> : null}
            <Text style={[styles.author, { color: face.cardFrontMuted }]}>{(thought.attribution || "Mind Capital").toUpperCase()}</Text>
            <Text style={[styles.cue, { color: face.cardFrontMuted }]}>Tap to turn</Text>
          </View>
        }
        back={
          <View style={[styles.card, { backgroundColor: face.cardBack, borderColor }]}>
            <Image source={require("../../assets/monogram-burgundy.png")} style={styles.crest} />
            <Text style={[styles.kicker, { color: face.cardBackMuted }]}>Perspective</Text>
            <Text style={[styles.body, { color: face.cardBackInk }]}>{String(daily.perspective || "")}</Text>
            <Text style={[styles.kicker, { color: face.cardBackMuted }]}>Question of the day</Text>
            <Text style={[styles.question, { color: face.cardBackInk }]}>{String(daily.question || "")}</Text>
            <Text style={[styles.source, { color: face.cardBackMuted }]}>{thought.sourceDetail}</Text>
            <Text style={[styles.source, { color: face.cardBackMuted }]}>{themeName} · {thought.subtopic}</Text>
            <View style={styles.row}>
              <Pressable onPress={() => router.push({ pathname: "/deeper", params: { date: String(daily.date || "") } })}><Text style={styles.link}>Go deeper</Text></Pressable>
              <Pressable onPress={() => router.push({ pathname: "/discussion", params: { thoughtId: thought.id, date: String(daily.date || "") } })}><Text style={styles.link}>Discussion</Text></Pressable>
              <Pressable onPress={() => setMenu(true)}><Text style={styles.more}>···</Text></Pressable>
            </View>
            <Text style={[styles.cue, { color: face.cardBackMuted }]}>Tap to turn back</Text>
          </View>
        }
      />
      <Modal visible={menu} transparent animationType="fade" onRequestClose={() => setMenu(false)}>
        <Pressable style={styles.sheet} onPress={() => setMenu(false)}>
          <View style={styles.sheetCard}>
            <Pressable onPress={() => { setMenu(false); void api("bookmarks", { method: "POST", token, body: { contentType: "thought", contentId: thought.id } }); }}><Text style={styles.sheetItem}>Save</Text></Pressable>
            <Pressable onPress={() => { setMenu(false); void shareCard(); }}><Text style={styles.sheetItem}>Share</Text></Pressable>
            <Pressable onPress={() => { setMenu(false); router.push({ pathname: "/journal/edit", params: { thoughtId: thought.id, date: String(daily.date || "") } }); }}><Text style={styles.sheetItem}>Journal</Text></Pressable>
            <Pressable onPress={() => { setMenu(false); router.push({ pathname: "/mentor", params: { thoughtId: thought.id } }); }}><Text style={styles.sheetItem}>Mentor</Text></Pressable>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

function Ground({ uri }: { uri: string }) {
  if (Platform.OS === "web") return createElement("img", { src: uri, alt: "", style: { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.7 } });
  return <Image source={{ uri }} style={styles.art} />;
}

function Key() {
  const uri = `${API_URL}/appearance/greek-key.svg`;
  if (Platform.OS === "web") {
    return createElement("div", {
      style: { width: "100%", height: 14, marginBottom: 10, backgroundImage: `url(${uri})`, backgroundRepeat: "repeat-x", backgroundSize: "64px 12px" },
    });
  }
  return <Image source={{ uri }} style={styles.key} resizeMode="repeat" />;
}

async function schedule(choice: string, time: string, author: string) {
  await Notifications.cancelScheduledNotificationAsync("thought-daily").catch(() => undefined);
  if (choice !== "notification" && choice !== "both") return;
  const granted = await Notifications.requestPermissionsAsync();
  if (!granted.granted) return;
  const [hour, minute] = (time || "08:00").split(":").map(Number);
  await Notifications.scheduleNotificationAsync({
    identifier: "thought-daily",
    content: { title: "Your Thought of the Day is ready", body: author },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: hour || 8, minute: minute || 0 },
  });
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: "center", padding: 22 },
  art: { ...StyleSheet.absoluteFill, opacity: 0.65 },
  card: { borderWidth: 1, minHeight: 460, padding: 22, justifyContent: "flex-start" },
  crest: { width: 28, height: 28, resizeMode: "contain", marginBottom: 10 },
  key: { width: "100%", height: 14, marginBottom: 10 },
  meta: { fontSize: 12, letterSpacing: 0.4 },
  quote: { fontFamily: "CormorantGaramond_500Medium", fontSize: 32, lineHeight: 38, marginTop: 28 },
  rule: { width: 64, height: 1, marginTop: 22, marginBottom: 12 },
  author: { letterSpacing: 2, fontSize: 12, fontFamily: "Inter_500Medium" },
  cue: { marginTop: "auto", paddingTop: 24, fontSize: 12 },
  kicker: { marginTop: 16, fontSize: 13 },
  body: { fontSize: 16, lineHeight: 24, marginTop: 6 },
  question: { fontFamily: "CormorantGaramond_500Medium", fontSize: 24, lineHeight: 30, marginTop: 6 },
  source: { marginTop: 12, fontSize: 13 },
  row: { flexDirection: "row", justifyContent: "space-between", marginTop: 22 },
  link: { color: "#6e2433", borderBottomWidth: 1, borderBottomColor: "#b8956c" },
  more: { fontSize: 20, letterSpacing: 2 },
  quiet: { textAlign: "center", color: "#7a6e64" },
  sheet: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.25)" },
  sheetCard: { backgroundColor: "#fbf8f2", padding: 22, gap: 16 },
  sheetItem: { fontSize: 18, fontFamily: "CormorantGaramond_500Medium" },
});
