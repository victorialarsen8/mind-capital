"use client";

import { useState } from "react";

export function PushPanel({ configured }: { configured: boolean }) {
  const [note, setNote] = useState("");
  if (!configured) return null;
  async function enable() {
    const registration = await navigator.serviceWorker.register("/sw.js");
    const keyResponse = await fetch("/api/push/key");
    const keyData = (await keyResponse.json()) as { publicKey?: string; error?: string };
    if (!keyData.publicKey) {
      setNote(keyData.error || "Push is not configured.");
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      setNote("The browser did not grant notification permission.");
      return;
    }
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(keyData.publicKey),
    });
    const json = subscription.toJSON();
    const response = await fetch("/api/push/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(json),
    });
    setNote(response.ok ? "This browser will receive push when you have allowed it in preferences." : "The subscription could not be saved.");
  }
  return (
    <div className="panel" style={{ marginBottom: "1rem" }}>
      <p className="kicker">This browser</p>
      <button className="btn" type="button" onClick={() => void enable()}>Enable push on this device</button>
      {note ? <p className="small">{note}</p> : null}
    </div>
  );
}

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const output = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) output[i] = raw.charCodeAt(i);
  return output;
}
