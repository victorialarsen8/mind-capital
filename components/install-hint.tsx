"use client";

import { useEffect, useState } from "react";

type InstallEvent = Event & { prompt: () => Promise<void> };

export function InstallHint() {
  const [kind, setKind] = useState<"ios" | "android" | null>(null);
  const [promptEvent, setPromptEvent] = useState<InstallEvent | null>(null);

  useEffect(() => {
    if (window.localStorage.getItem("mc-install-dismissed") === "1") return;
    const nav = navigator as Navigator & { standalone?: boolean };
    const standalone = window.matchMedia("(display-mode: standalone)").matches || nav.standalone === true;
    if (standalone) return;
    if (/iphone|ipad|ipod/i.test(navigator.userAgent)) setKind("ios");
    function onPrompt(event: Event) {
      event.preventDefault();
      setPromptEvent(event as InstallEvent);
      setKind("android");
    }
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (!kind) return null;

  function dismiss() {
    window.localStorage.setItem("mc-install-dismissed", "1");
    setKind(null);
  }

  return (
    <aside className="install-hint" role="dialog" aria-label="Add to Home Screen">
      {kind === "ios" ? (
        <p>Add Mind Capital to your Home Screen. Tap Share, then Add to Home Screen.</p>
      ) : (
        <p>Add Mind Capital to your Home Screen.</p>
      )}
      <div className="install-actions">
        {kind === "android" && promptEvent ? (
          <button type="button" onClick={() => void promptEvent.prompt().then(dismiss)}>Install</button>
        ) : null}
        <button type="button" onClick={dismiss}>Not now</button>
      </div>
    </aside>
  );
}
