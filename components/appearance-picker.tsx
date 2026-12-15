"use client";

import { useState } from "react";
import { setAppearanceAction } from "@/app/actions";
import { CardMark, lookStyle, type CardLook } from "@/components/today-card";

const FONTS = [
  { id: "classic", label: "Classic serif" },
  { id: "modern", label: "Modern serif" },
  { id: "clean", label: "Clean sans" },
] as const;
const SIZES = [
  { id: "small", label: "Small" },
  { id: "standard", label: "Standard" },
  { id: "large", label: "Large" },
] as const;
const FINISHES = [
  { id: "gold", label: "Gold border" },
  { id: "line", label: "Fine line" },
  { id: "none", label: "None" },
] as const;

export function AppearancePicker({
  themes,
  current,
  quote,
  attribution,
  edition,
  dateLabel,
  fontStyle,
  textSize,
  cardFinish,
  cardBackground = "default",
  hasBackground = false,
}: {
  themes: (CardLook & { description: string })[];
  current: string;
  quote: string;
  attribution: string;
  edition: string;
  dateLabel: string;
  fontStyle: string;
  textSize: string;
  cardFinish: string;
  cardBackground?: string;
  hasBackground?: boolean;
}) {
  const [selected, setSelected] = useState(current);
  const [font, setFont] = useState(fontStyle);
  const [size, setSize] = useState(textSize);
  const [finish, setFinish] = useState(cardFinish);
  const [bgMode, setBgMode] = useState(cardBackground === "own" ? "own" : "default");
  const [bgUrl, setBgUrl] = useState<string | null>(cardBackground === "own" && hasBackground ? "/api/background" : null);
  const [bgNote, setBgNote] = useState("");
  const look = themes.find((theme) => theme.id === selected) ?? themes[0];
  const tokens = look.light;
  return (
    <form action={setAppearanceAction} className="stack">
      <input type="hidden" name="cardTheme" value={selected} />
      <input type="hidden" name="fontStyle" value={font} />
      <input type="hidden" name="textSize" value={size} />
      <input type="hidden" name="cardFinish" value={finish} />
      <input type="hidden" name="cardBackground" value={bgMode} />
      <div
        className={`themed-ground${bgMode === "own" && bgUrl ? " has-user-bg" : ""}`}
        style={{ ...lookStyle(tokens), minHeight: 0, padding: "1.2rem", ...(bgMode === "own" && bgUrl ? { ["--user-bg" as string]: `url(${bgUrl})` } : {}) }}
      >
        {look.artwork && !(bgMode === "own" && bgUrl) ? <img className="atmosphere" src={look.artwork} alt="" /> : null}
        <article className={`preview-card ornament-${look.ornament} card-font-${font} card-size-${size} finish-${finish}`} style={{ position: "relative", zIndex: 1, maxWidth: 420 }}>
          {look.ornament === "greek-key" ? <div className="meander" /> : null}
          <p className="author-caps" style={{ color: "var(--card-front-muted)" }}>{edition} · {dateLabel}</p>
          <p className="pull preview-quote">{quote}</p>
          <CardMark ornament={look.ornament} />
          <p className="author-caps">{attribution}</p>
          {look.ornament === "greek-key" ? <img className="laurel" src="/appearance/laurel.svg" alt="" /> : null}
        </article>
      </div>
      <div className="appearance-grid">
        {themes.map((theme) => (
          <button
            key={theme.id}
            type="button"
            className="appearance-option"
            aria-pressed={theme.id === selected}
            onClick={() => setSelected(theme.id)}
          >
            <span className="preview-card" style={lookStyle(theme.light)}>
              <span className="author-caps">{theme.name}</span>
              <span style={{ fontFamily: "var(--font-serif)", fontSize: "1.05rem" }}>{quote.slice(0, 72)}</span>
            </span>
            <span className="small muted">{theme.description}</span>
          </button>
        ))}
      </div>
      <section className="refine" aria-label="Type">
        <Choice label="Font style" options={FONTS} value={font} onChange={setFont} />
        <Choice label="Text size" options={SIZES} value={size} onChange={setSize} />
        <Choice label="Card finish" options={FINISHES} value={finish} onChange={setFinish} />
        <div className="refine-row">
          <p className="kicker">Background</p>
          <div role="radiogroup" aria-label="Background">
            <button type="button" role="radio" aria-checked={bgMode === "default"} onClick={() => setBgMode("default")}>Default</button>
            <button type="button" role="radio" aria-checked={bgMode === "own"} onClick={() => setBgMode("own")}>Your own image</button>
          </div>
          {bgMode === "own" ? (
            <span className="portrait-field">
              <label className="text-link">
                {bgUrl ? "Change image" : "Choose an image"}
                <input type="file" accept="image/*" onChange={(event) => void chooseBackground(event.target.files?.[0], setBgUrl, setBgMode, setBgNote)} />
              </label>
              {bgUrl ? <button className="text-link" type="button" onClick={() => void removeBackground(setBgUrl, setBgMode)}>Remove</button> : null}
            </span>
          ) : null}
          {bgNote ? <p className="small">{bgNote}</p> : null}
        </div>
      </section>
      <button className="btn-primary" type="submit">Save appearance</button>
    </form>
  );
}

async function chooseBackground(
  file: File | undefined,
  setUrl: (value: string | null) => void,
  setMode: (value: string) => void,
  setNote: (value: string) => void,
) {
  if (!file) return;
  setNote("");
  try {
    const prepared = await prepareBackground(file);
    const preview = URL.createObjectURL(file);
    setUrl(preview);
    setMode("own");
    const response = await fetch("/api/background", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(prepared),
    });
    if (!response.ok) {
      setNote("That image could not be saved.");
      return;
    }
    setUrl(`/api/background?v=${Date.now()}`);
  } catch {
    setNote("That image could not be saved.");
  }
}

async function removeBackground(setUrl: (value: string | null) => void, setMode: (value: string) => void) {
  await fetch("/api/background", { method: "DELETE" });
  setUrl(null);
  setMode("default");
}

async function prepareBackground(file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  let quality = 0.82;
  let blob = await canvasToBlob(canvas, quality);
  while (blob.size > 400_000 && quality > 0.45) {
    quality -= 0.08;
    blob = await canvasToBlob(canvas, quality);
  }
  if (blob.size > 400_000) throw new Error("large");
  const data = await blobToBase64(blob);
  return { mime: "image/jpeg", data };
}

function canvasToBlob(canvas: HTMLCanvasElement, quality: number) {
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

function Choice({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly { id: string; label: string }[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="refine-row">
      <p className="kicker">{label}</p>
      <div role="radiogroup" aria-label={label}>
        {options.map((option) => (
          <button key={option.id} type="button" role="radio" aria-checked={option.id === value} onClick={() => onChange(option.id)}>
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
