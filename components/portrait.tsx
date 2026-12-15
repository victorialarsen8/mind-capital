"use client";

import { useState } from "react";

export function Portrait({ name, src, size = 32 }: { name: string; src?: string | null; size?: number }) {
  const [failed, setFailed] = useState(false);
  const letter = (name.trim().charAt(0) || "M").toUpperCase();
  const style = { width: size, height: size, fontSize: Math.round(size * 0.42) };
  if (!src || failed) {
    return <span className="portrait" style={style} aria-hidden>{letter}</span>;
  }
  return <img className="portrait" style={style} src={src} alt="" onError={() => setFailed(true)} />;
}

export function PhotoField({ name, hasPhoto }: { name: string; hasPhoto: boolean }) {
  const [src, setSrc] = useState<string | null>(hasPhoto ? "/api/avatar" : null);
  const [note, setNote] = useState("");

  async function choose(file: File | undefined) {
    if (!file) return;
    setNote("");
    try {
      const prepared = await preparePhoto(file);
      const response = await fetch("/api/avatar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(prepared),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        setNote(data.error || "That photograph could not be saved.");
        return;
      }
      setSrc(`/api/avatar?v=${Date.now()}`);
    } catch {
      setNote("That photograph could not be saved.");
    }
  }

  async function remove() {
    await fetch("/api/avatar", { method: "DELETE" });
    setSrc(null);
    setNote("");
  }

  return (
    <div className="portrait-field">
      <Portrait name={name} src={src} size={56} />
      <div>
        <label className="text-link">
          {src ? "Change photograph" : "Add a photograph"}
          <input type="file" accept="image/*" onChange={(event) => void choose(event.target.files?.[0])} />
        </label>
        {src ? <button className="text-link" type="button" onClick={() => void remove()}>Remove</button> : null}
        {note ? <p className="small">{note}</p> : null}
      </div>
    </div>
  );
}

async function preparePhoto(file: File) {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.beginPath();
  ctx.arc(128, 128, 128, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 256, 256);
  bitmap.close();
  let quality = 0.86;
  let blob = await toBlob(canvas, quality);
  while (blob.size > 100_000 && quality > 0.45) {
    quality -= 0.08;
    blob = await toBlob(canvas, quality);
  }
  if (blob.size > 100_000) throw new Error("large");
  const data = await blobToBase64(blob);
  return { mime: "image/jpeg", data };
}

function toBlob(canvas: HTMLCanvasElement, quality: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("blob"))), "image/jpeg", quality);
  });
}

function blobToBase64(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const value = String(reader.result || "");
      resolve(value.slice(value.indexOf(",") + 1));
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}
