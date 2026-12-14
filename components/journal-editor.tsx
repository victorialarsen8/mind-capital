"use client";

import { useActionState, useRef, useState } from "react";
import { saveJournalAction } from "@/app/actions";
import type { ActionState } from "@/lib/action-state";

const PROMPTS = [
  ["assumption", "What assumption does this challenge?"],
  ["experience", "Where have I experienced this?"],
  ["business", "How could I apply it to my business?"],
  ["disagree", "What would someone who disagrees argue?"],
  ["reconsider", "What behaviour or decision might I reconsider?"],
  ["action", "One practical action?"],
] as const;

export function JournalEditor({
  entry,
  date,
  thoughtId,
  question,
  saved,
}: {
  entry?: {
    id: string;
    questionResponse: string;
    observations: string;
    applications: string;
    actionPoints: string;
    tags: string[];
    guided: Record<string, string>;
    hasVoice: boolean;
  };
  date: string;
  thoughtId: string;
  question: string;
  saved?: boolean;
}) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveJournalAction, {});
  const [voice, setVoice] = useState<string | null>(null);
  const [mime, setMime] = useState("audio/webm");
  const [recording, setRecording] = useState(false);
  const [removeVoice, setRemoveVoice] = useState(false);
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);

  async function toggleRecord() {
    if (recording && recorder.current) {
      recorder.current.stop();
      setRecording(false);
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      alert("This browser does not expose a microphone recorder.");
      return;
    }
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const media = new MediaRecorder(stream);
    chunks.current = [];
    media.ondataavailable = (event) => {
      if (event.data.size) chunks.current.push(event.data);
    };
    media.onstop = async () => {
      stream.getTracks().forEach((track) => track.stop());
      const blob = new Blob(chunks.current, { type: media.mimeType || "audio/webm" });
      const data = await blobToData(blob);
      setMime(blob.type || "audio/webm");
      setVoice(data);
      setRemoveVoice(false);
    };
    recorder.current = media;
    media.start();
    setRecording(true);
  }

  return (
    <form action={action} className="stack">
      {saved ? <p className="notice">Saved on your account. It is not shared.</p> : null}
      {state.error ? <p className="notice" role="alert">{state.error}</p> : null}
      {question ? <p className="question">{question}</p> : null}
      <input type="hidden" name="id" value={entry?.id || ""} />
      <input type="hidden" name="localDate" value={date} />
      <input type="hidden" name="thoughtId" value={thoughtId} />
      <label>Response to the question<textarea name="questionResponse" defaultValue={entry?.questionResponse} /></label>
      <label>Observations<textarea name="observations" defaultValue={entry?.observations} /></label>
      <label>Practical applications<textarea name="applications" defaultValue={entry?.applications} /></label>
      <label>Action points<textarea name="actionPoints" defaultValue={entry?.actionPoints} /></label>
      <label>Topic tags, separated by commas<input name="tags" type="text" defaultValue={entry?.tags.join(", ") || ""} /></label>
      <details>
        <summary className="btn">Optional guided prompts</summary>
        <div className="stack" style={{ marginTop: "0.8rem" }}>
          {PROMPTS.map(([name, label]) => (
            <label key={name}>{label}<textarea name={name} defaultValue={entry?.guided?.[name] || ""} /></label>
          ))}
        </div>
      </details>
      <div className="panel">
        <p className="kicker">Voice note</p>
        <p className="small muted">Recorded in this browser when the microphone is allowed. Stored only on your account.</p>
        <div className="row">
          <button className="btn" type="button" onClick={() => void toggleRecord()}>{recording ? "Stop" : "Record"}</button>
          {entry?.hasVoice && !removeVoice ? <audio controls src={`/api/journal/${entry.id}/voice`} /> : null}
          {voice ? <audio controls src={voice} /> : null}
        </div>
        {entry?.hasVoice ? (
          <label className="check"><input type="checkbox" checked={removeVoice} onChange={(event) => setRemoveVoice(event.target.checked)} /> Remove the saved voice note</label>
        ) : null}
        {removeVoice ? <input type="hidden" name="voiceNote" value="" /> : null}
        {voice ? <input type="hidden" name="voiceNote" value={voice} /> : null}
        <input type="hidden" name="voiceMime" value={mime} />
      </div>
      <button className="btn-primary" disabled={pending} type="submit">{pending ? "Saving…" : "Save entry"}</button>
    </form>
  );
}

function blobToData(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read the recording."));
    reader.readAsDataURL(blob);
  });
}
