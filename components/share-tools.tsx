"use client";

import { useState } from "react";

export function ShareTools({
  dateLabel,
  edition = "",
  theme = "",
  text,
  attribution,
  source,
  perspective,
  question,
  front = "#3e1520",
  ink = "#f6f0e6",
  muted = "#e4d2b0",
  accent = "#c4a574",
  quiet = false,
}: {
  dateLabel: string;
  edition?: string;
  theme?: string;
  text: string;
  attribution: string;
  source: string;
  perspective: string;
  question: string;
  front?: string;
  ink?: string;
  muted?: string;
  accent?: string;
  quiet?: boolean;
}) {
  const [note, setNote] = useState("");
  const plain = `Mind Capital\n${dateLabel}\n${theme}\n\n${text}\n\n— ${attribution}\n${source}\n\nPerspective\n${perspective}\n\nQuestion\n${question}\n\nThink deeper. Lead better. See differently.`;

  async function copyText() {
    await navigator.clipboard.writeText(plain);
    setNote("Text copied.");
  }

  async function card() {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1440;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#f3eee6";
    ctx.fillRect(0, 0, 1080, 1440);
    ctx.fillStyle = front;
    ctx.fillRect(70, 70, 940, 1300);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(86, 86, 908, 1268);
    const mark = new Image();
    mark.src = "/brand/monogram-ivory.png";
    await mark.decode().catch(() => undefined);
    if (mark.complete && mark.naturalWidth) ctx.drawImage(mark, 128, 132, 56, 56);
    ctx.fillStyle = muted;
    ctx.font = "400 22px Inter, sans-serif";
    ctx.fillText(dateLabel, 214, 174);
    ctx.textAlign = "right";
    ctx.fillText(edition, 960, 174);
    ctx.textAlign = "left";
    ctx.fillStyle = ink;
    await document.fonts.load('500 64px "Cormorant Garamond"');
    ctx.font = '500 58px "Cormorant Garamond", Georgia, serif';
    const lines = wrap(ctx, text, 800);
    let y = 320;
    for (const row of lines.slice(0, 11)) {
      ctx.fillText(row, 140, y);
      y += 72;
    }
    ctx.strokeStyle = accent;
    ctx.beginPath();
    ctx.moveTo(140, y + 10);
    ctx.lineTo(212, y + 10);
    ctx.stroke();
    ctx.fillStyle = muted;
    ctx.font = "500 22px Inter, sans-serif";
    ctx.fillText(attribution.toUpperCase(), 140, y + 52);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) return;
    const file = new File([blob], "mind-capital.png", { type: "image/png" });
    if (navigator.share && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: "Mind Capital", text: plain });
      setNote("Share sheet opened.");
      return;
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "mind-capital.png";
    link.click();
    URL.revokeObjectURL(url);
    setNote("Card downloaded.");
  }

  if (quiet) {
    return (
      <div className="share-quiet">
        <button type="button" onClick={() => void copyText()}>Copy text</button>
        <button type="button" onClick={() => void card()}>Share card</button>
        {note ? <span className="small muted">{note}</span> : null}
      </div>
    );
  }
  return (
    <div className="row">
      <button className="btn" type="button" onClick={() => void copyText()}>Copy text</button>
      <button className="btn" type="button" onClick={() => void card()}>Share card</button>
      {note ? <span className="small muted">{note}</span> : null}
    </div>
  );
}

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number) {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > width) {
      if (line) lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}
