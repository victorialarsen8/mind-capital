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
  quiet?: boolean;
}) {
  const [note, setNote] = useState("");
  const plain = `Mind Capital\n${dateLabel}\n\n${text}\n\n— ${attribution}\n${source}\n\nPerspective\n${perspective}\n\nQuestion\n${question}\n\nThink deeper. Lead better. See differently.`;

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
    ctx.fillStyle = "#f7f3ec";
    ctx.fillRect(0, 0, 1080, 1440);
    ctx.fillStyle = "#fbf8f2";
    ctx.fillRect(70, 70, 940, 1300);
    ctx.strokeStyle = "rgba(42, 36, 32, 0.18)";
    ctx.lineWidth = 2;
    ctx.strokeRect(70, 70, 940, 1300);
    ctx.beginPath();
    ctx.arc(150, 168, 28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#6e2433";
    ctx.font = "500 18px Georgia, serif";
    ctx.fillText("MC", 132, 174);
    ctx.fillStyle = "#7a6e64";
    ctx.font = "400 26px Inter, sans-serif";
    ctx.fillText(dateLabel, 200, 176);
    ctx.textAlign = "right";
    ctx.fillText(edition, 950, 176);
    ctx.textAlign = "left";
    ctx.fillStyle = "#2a2420";
    await document.fonts.load('500 64px "Cormorant Garamond"');
    ctx.font = '500 58px "Cormorant Garamond", Georgia, serif';
    const lines = wrap(ctx, text, 820);
    let y = 300;
    for (const row of lines.slice(0, 12)) {
      ctx.fillText(row, 130, y);
      y += 72;
    }
    ctx.fillStyle = "#7a6e64";
    ctx.font = 'italic 32px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(attribution, 130, y + 36);
    ctx.font = "400 24px Inter, sans-serif";
    ctx.fillText(theme, 130, 1288);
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
