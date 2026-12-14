"use client";

import { useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode } from "react";

function interactive(target: EventTarget | null) {
  return target instanceof Element && Boolean(target.closest("a, button, summary, input, textarea, select, label, form"));
}

export function FlipCard({
  label,
  front,
  back,
  compact = false,
  className = "",
}: {
  label: string;
  front: ReactNode;
  back: ReactNode;
  compact?: boolean;
  className?: string;
}) {
  const [flipped, setFlipped] = useState(false);
  const origin = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);

  function turn() {
    setFlipped((value) => !value);
  }

  function onClick(event: MouseEvent) {
    if (swiped.current) {
      swiped.current = false;
      return;
    }
    if (interactive(event.target)) return;
    turn();
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      turn();
    }
  }

  function onPointerDown(event: PointerEvent) {
    origin.current = { x: event.clientX, y: event.clientY };
  }

  function onPointerUp(event: PointerEvent) {
    if (!origin.current) return;
    const dx = event.clientX - origin.current.x;
    const dy = event.clientY - origin.current.y;
    origin.current = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      swiped.current = true;
      turn();
    }
  }

  const faceProps = {
    onClick,
    onKeyDown,
    onPointerDown,
    onPointerUp,
  };

  return (
    <div className={`flip-scene${compact ? " compact" : ""}${flipped ? " is-flipped" : ""} ${className}`.trim()}>
      <div className="flip-inner">
        <div
          className="flip-face"
          role="button"
          tabIndex={flipped ? -1 : 0}
          aria-pressed={flipped}
          aria-label={`${label}. Turn the card.`}
          inert={flipped}
          {...faceProps}
        >
          {front}
          <p className="turn-cue">Tap to turn</p>
        </div>
        <div
          className="flip-face flip-back"
          role="button"
          tabIndex={flipped ? 0 : -1}
          aria-pressed={flipped}
          aria-label={`${label}, other side. Turn the card back.`}
          inert={!flipped}
          {...faceProps}
        >
          {back}
          <p className="turn-cue">Tap to turn back</p>
        </div>
      </div>
    </div>
  );
}
