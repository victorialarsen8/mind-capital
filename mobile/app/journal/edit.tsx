import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput } from "react-native";
import { useAudioRecorder, RecordingPresets, requestRecordingPermissionsAsync } from "expo-audio";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { File } from "expo-file-system";
import { useLocalSearchParams, router } from "expo-router";
import { api } from "../../src/api";
import { useSession } from "../../src/session";

const PROMPTS: [string, string][] = [
  ["assumption", "What assumption does this challenge?"],
  ["experience", "Where have I experienced this?"],
  ["business", "How could I apply it to my business?"],
  ["disagree", "What would someone who disagrees argue?"],
  ["reconsider", "What behaviour might I reconsider?"],
  ["action", "One practical action?"],
];

export default function JournalEdit() {
  const { token } = useSession();
  const params = useLocalSearchParams<{ id?: string; thoughtId?: string; date?: string }>();
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const [questionResponse, setQuestion] = useState("");
  const [observations, setObservations] = useState("");
  const [applications, setApplications] = useState("");
  const [actionPoints, setActions] = useState("");
  const [tags, setTags] = useState("");
  const [guided, setGuided] = useState<Record<string, string>>({});
  const [note, setNote] = useState("");
  const [recording, setRecording] = useState(false);

  useEffect(() => {
    if (!token || !params.id) return;
    api<{ entry: { questionResponse: string; observations: string; applications: string; actionPoints: string; tags: string[]; guided: Record<string, string> } }>(`journal/${params.id}`, { token }).then((data) => {
      setQuestion(data.entry.questionResponse);
      setObservations(data.entry.observations);
      setApplications(data.entry.applications);
      setActions(data.entry.actionPoints);
      setTags(data.entry.tags.join(", "));
      setGuided(data.entry.guided || {});
    }).catch(() => undefined);
  }, [token, params.id]);

  async function save() {
    const body = {
      localDate: params.date || "",
      thoughtId: params.thoughtId || "",
      questionResponse,
      observations,
      applications,
      actionPoints,
      tags,
      guided,
    };
    const path = params.id ? `journal/${params.id}` : "journal";
    const data = await api<{ entry: { id: string } }>(path, { method: params.id ? "PATCH" : "POST", token, body });
    setNote("Saved on your account.");
    if (!params.id) router.replace(`/journal/edit?id=${data.entry.id}`);
  }

  async function toggleVoice() {
    if (!params.id) {
      setNote("Save the note before adding a voice recording.");
      return;
    }
    if (!recording) {
      const permission = await requestRecordingPermissionsAsync();
      if (!permission.granted) return;
      await recorder.prepareToRecordAsync();
      recorder.record();
      setRecording(true);
      return;
    }
    await recorder.stop();
    setRecording(false);
    const uri = recorder.uri;
    if (!uri || !token) return;
    const bytes = new Uint8Array(await new File(uri).arrayBuffer());
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    await api(`journal/${params.id}/voice`, { method: "POST", token, body: { data: btoa(binary), mime: "audio/m4a" } });
    setNote("Voice note saved.");
  }

  async function exportPdf() {
    const html = `<html><body style="font-family: Georgia, serif; padding: 32px;"><h1>Journal</h1><p>${questionResponse}</p><p>${observations}</p><p>${applications}</p><p>${actionPoints}</p></body></html>`;
    const file = await Print.printToFileAsync({ html });
    await Sharing.shareAsync(file.uri);
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Note</Text>
      <TextInput multiline placeholder="Response to the question" value={questionResponse} onChangeText={setQuestion} style={styles.input} />
      <TextInput multiline placeholder="Observations" value={observations} onChangeText={setObservations} style={styles.input} />
      <TextInput multiline placeholder="Practical applications" value={applications} onChangeText={setApplications} style={styles.input} />
      <TextInput multiline placeholder="Action points" value={actionPoints} onChangeText={setActions} style={styles.input} />
      <TextInput placeholder="Tags, separated by commas" value={tags} onChangeText={setTags} style={styles.input} />
      {PROMPTS.map(([key, label]) => (
        <TextInput key={key} multiline placeholder={label} value={guided[key] || ""} onChangeText={(value) => setGuided((current) => ({ ...current, [key]: value }))} style={styles.input} />
      ))}
      <Pressable onPress={() => void save()}><Text style={styles.link}>Save</Text></Pressable>
      <Pressable onPress={() => void toggleVoice()}><Text style={styles.link}>{recording ? "Stop and keep" : "Voice note"}</Text></Pressable>
      <Pressable onPress={() => void exportPdf()}><Text style={styles.link}>Export PDF</Text></Pressable>
      {params.id ? <Pressable onPress={() => void api(`journal/${params.id}`, { method: "DELETE", token }).then(() => router.back())}><Text style={styles.quiet}>Delete</Text></Pressable> : null}
      {note ? <Text>{note}</Text> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f7f3ec" },
  content: { padding: 24, paddingTop: 64, gap: 12 },
  title: { fontFamily: "CormorantGaramond_500Medium", fontSize: 36 },
  input: { minHeight: 44, borderBottomWidth: 1, borderBottomColor: "rgba(42,36,32,0.2)" },
  link: { color: "#6e2433" },
  quiet: { color: "#7a6e64" },
});
