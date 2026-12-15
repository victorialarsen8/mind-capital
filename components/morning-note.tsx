"use client";

import { useEffect, useState } from "react";

function iosSafari() {
  const nav = navigator as Navigator & { standalone?: boolean };
  const iOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const standalone = window.matchMedia("(display-mode: standalone)").matches || nav.standalone === true;
  return iOS && !standalone;
}

function supported() {
  return "Notification" in window && "serviceWorker" in navigator && "PushManager" in window;
}

async function currentSubscription() {
  const registration = await navigator.serviceWorker.getRegistration("/sw.js");
  return registration?.pushManager.getSubscription() ?? null;
}

export async function enableMorningNote() {
  if (!supported() || iosSafari()) return "skip" as const;
  const permission = await Notification.requestPermission();
  if (permission !== "granted") return "denied" as const;
  const registration = await navigator.serviceWorker.register("/sw.js");
  const keyResponse = await fetch("/api/push/key");
  const keyData = (await keyResponse.json()) as { publicKey?: string };
  if (!keyData.publicKey) return "unavailable" as const;
  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(keyData.publicKey),
  });
  const response = await fetch("/api/push/subscribe", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(subscription.toJSON()),
  });
  return response.ok ? ("on" as const) : ("unavailable" as const);
}

export function DeliverySelect({ defaultValue, configured }: { defaultValue: string; configured: boolean }) {
  return (
    <label>
      How the daily thought arrives
      <select
        name="deliveryChoice"
        defaultValue={defaultValue}
        onChange={(event) => {
          const value = event.target.value;
          if (configured && (value === "notification" || value === "both")) void enableMorningNote();
        }}
      >
        <option value="notification">A daily reminder</option>
        <option value="widget">A home-screen widget</option>
        <option value="both">Reminder and widget</option>
        <option value="none">Neither</option>
      </select>
    </label>
  );
}

export function MorningNote({ configured }: { configured: boolean }) {
  const [ready, setReady] = useState(false);
  const [on, setOn] = useState(false);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!configured || !supported() || iosSafari()) return;
    let cancel = false;
    currentSubscription().then((subscription) => {
      if (!cancel) {
        setOn(Boolean(subscription));
        setReady(true);
      }
    }).catch(() => setReady(true));
    return () => {
      cancel = true;
    };
  }, [configured]);

  if (!configured || !ready) return null;

  async function toggle() {
    setNote("");
    if (on) {
      const subscription = await currentSubscription();
      if (subscription) {
        const endpoint = subscription.endpoint;
        await subscription.unsubscribe().catch(() => undefined);
        await fetch("/api/push/subscribe", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint }),
        });
      }
      setOn(false);
      return;
    }
    const result = await enableMorningNote();
    if (result === "on") {
      setOn(true);
      return;
    }
    if (result === "denied") setNote("Morning notes stay off in this browser.");
  }

  return (
    <div className="morning-note">
      <button type="button" className="check morning-toggle" aria-pressed={on} onClick={() => void toggle()}>
        <span className={`switch${on ? " is-on" : ""}`} aria-hidden />
        Morning note
      </button>
      <p className="small muted">A short note when the day’s thought is ready.</p>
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
