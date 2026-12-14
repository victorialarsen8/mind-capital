"use client";

import { useState } from "react";

export function ShareTools({
  dateLabel,
  text,
  attribution,
  source,
  perspective,
  question,
  quiet = false,
}: {
  dateLabel: string;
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
    canvas.height = 1350;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#3e1520";
    ctx.fillRect(0, 0, 1080, 1350);
    ctx.strokeStyle = "#c4a574";
    ctx.lineWidth = 2;
    ctx.strokeRect(64, 64, 952, 1222);
    ctx.fillStyle = "#d7c09a";
    ctx.font = "600 22px Inter, sans-serif";
    ctx.fillText("MIND CAPITAL", 108, 140);
    ctx.font = "500 20px Inter, sans-serif";
    ctx.fillText(dateLabel.toUpperCase(), 108, 176);
    ctx.fillStyle = "#f6f0e6";
    await document.fonts.load('500 64px "Cormorant Garamond"');
    ctx.font = '500 64px "Cormorant Garamond", Georgia, serif';
    const words = text.split(" ");
    const lines: string[] = [];
    let line = "";
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (ctx.measureText(next).width > 860) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    if (line) lines.push(line);
    let y = 280;
    for (const row of lines.slice(0, 10)) {
      ctx.fillText(row, 108, y);
      y += 76;
    }
    ctx.fillStyle = "#d7c09a";
    ctx.font = "500 26px Inter, sans-serif";
    y += 20;
    ctx.fillText(attribution, 108, y);
    ctx.fillStyle = "#f6f0e6";
    ctx.font = '500 32px "Cormorant Garamond", Georgia, serif';
    y += 90;
    const questionLines = wrap(ctx, question, 860);
    for (const row of questionLines.slice(0, 4)) {
      ctx.fillText(row, 108, y);
      y += 42;
    }
    ctx.fillStyle = "#d7c09a";
    ctx.font = "500 20px Inter, sans-serif";
    ctx.fillText("Think deeper. Lead better. See differently.", 108, 1220);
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
