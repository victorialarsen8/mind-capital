"use client";

import { useState } from "react";
import { MENTOR_MODES } from "@/lib/themes";

type Message = { role: "user" | "assistant"; content: string };

export function MentorStudio({
  configured,
  thoughtId,
  thoughtTitle,
  journalExcerpt,
  initialThreadId = "",
  initialRetain = false,
}: {
  configured: boolean;
  thoughtId: string;
  thoughtTitle: string;
  journalExcerpt: string;
  initialThreadId?: string;
  initialRetain?: boolean;
}) {
  const [mode, setMode] = useState("explain");
  const [retain, setRetain] = useState(initialRetain);
  const [includeJournal, setIncludeJournal] = useState(false);
  const [threadId, setThreadId] = useState(initialThreadId);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function send(event: React.FormEvent) {
    event.preventDefault();
    if (!input.trim() || pending) return;
    const content = input.trim();
    setInput("");
    setMessages((current) => [...current, { role: "user", content }]);
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, retain, includeJournal, threadId, thoughtId, message: content }),
      });
      const data = (await response.json()) as { reply?: string; error?: string; threadId?: string };
      if (!response.ok || !data.reply) {
        setError(data.error || "The mentor did not reply.");
      } else {
        if (data.threadId) setThreadId(data.threadId);
        setMessages((current) => [...current, { role: "assistant", content: data.reply! }]);
      }
    } catch {
      setError("The mentor could not be reached.");
    } finally {
      setPending(false);
    }
  }

  if (!configured) {
    return (
      <div className="notice">
        <strong>Needs configuration. </strong>
        The mentor calls a real language model. Set LLM_API_KEY, LLM_BASE_URL, and LLM_MODEL. An OpenAI-compatible provider such as xAI or OpenAI is supported. Until those are set, this desk stays quiet rather than inventing a reply.
      </div>
    );
  }

  return (
    <div className="stack">
      <div className="modes" role="toolbar" aria-label="Mentor modes">
        {MENTOR_MODES.map((item) => (
          <button key={item.id} className="btn" type="button" aria-pressed={mode === item.id} onClick={() => setMode(item.id)}>{item.label}</button>
        ))}
      </div>
      {thoughtTitle ? <p className="small muted">Discussing: {thoughtTitle}</p> : null}
      <div className="chat">
        {messages.map((message, index) => (
          <div key={`${message.role}-${index}`} className={`bubble ${message.role}`}>
            <p className="kicker">{message.role === "user" ? "You" : "Mentor"}</p>
            <p style={{ whiteSpace: "pre-wrap", margin: 0 }}>{message.content}</p>
          </div>
        ))}
        {pending ? <p className="small muted">Reading, then answering.</p> : null}
        {error ? <p className="notice" role="alert">{error}</p> : null}
      </div>
      <form onSubmit={(event) => void send(event)} className="stack">
        <label>Your point<textarea value={input} onChange={(event) => setInput(event.target.value)} required /></label>
        <label className="check"><input type="checkbox" checked={retain} onChange={(event) => setRetain(event.target.checked)} /> Remember this conversation. Off by default. Turning it on stores the thread on your account and sends prior turns with the next question.</label>
        {journalExcerpt ? (
          <label className="check"><input type="checkbox" checked={includeJournal} onChange={(event) => setIncludeJournal(event.target.checked)} /> Include my journal response with this message. It is sent only because you checked this.</label>
        ) : null}
        <button className="btn-primary" type="submit" disabled={pending}>Send</button>
      </form>
    </div>
  );
}
