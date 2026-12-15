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
}) {
  const [selected, setSelected] = useState(current);
  const [font, setFont] = useState(fontStyle);
  const [size, setSize] = useState(textSize);
  const [finish, setFinish] = useState(cardFinish);
  const look = themes.find((theme) => theme.id === selected) ?? themes[0];
  const tokens = look.light;
  return (
    <form action={setAppearanceAction} className="stack">
      <input type="hidden" name="cardTheme" value={selected} />
      <input type="hidden" name="fontStyle" value={font} />
      <input type="hidden" name="textSize" value={size} />
      <input type="hidden" name="cardFinish" value={finish} />
      <div className="themed-ground" style={{ ...lookStyle(tokens), minHeight: 0, padding: "1.2rem" }}>
        {look.artwork ? <img className="atmosphere" src={look.artwork} alt="" /> : null}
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
      </section>
      <button className="btn-primary" type="submit">Save appearance</button>
    </form>
  );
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
