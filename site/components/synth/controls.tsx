"use client";

import { useCallback, useRef, useState } from "react";

// Shared vertical-drag interaction for Knob + Fader. `range` is the pixel
// distance from value=0 to value=1.
function useVerticalDrag(
  value: number,
  onChange: (v: number) => void,
  range: number,
) {
  const start = useRef({ y: 0, v: 0 });
  const [dragging, setDragging] = useState(false);

  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      start.current = { y: e.clientY, v: value };
      setDragging(true);
    },
    [value],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragging) return;
      const dy = start.current.y - e.clientY; // drag up → increase
      onChange(Math.max(0, Math.min(1, start.current.v + dy / range)));
    },
    [dragging, onChange, range],
  );

  const onPointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.releasePointerCapture(e.pointerId);
    setDragging(false);
  }, []);

  return { onPointerDown, onPointerMove, onPointerUp, dragging };
}

export function Knob({
  label,
  value,
  onChange,
  size = 34,
  format,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  size?: number;
  format?: (v: number) => string;
}) {
  const handlers = useVerticalDrag(value, onChange, 160);
  // Map 0..1 to -135°..+135° (a 270° sweep, typical for hardware knobs).
  const angle = -135 + value * 270;
  return (
    <div className="flex flex-col items-center gap-1 select-none">
      <div
        className="relative cursor-ns-resize text-neutral-900"
        style={{ width: size, height: size, touchAction: "none" }}
        onPointerDown={handlers.onPointerDown}
        onPointerMove={handlers.onPointerMove}
        onPointerUp={handlers.onPointerUp}
      >
        <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
          <circle cx="16" cy="16" r="14" fill="white" stroke="currentColor" strokeWidth="1" />
          <g transform={`rotate(${angle}, 16, 16)`}>
            <line
              x1="16"
              y1="4"
              x2="16"
              y2="10"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </div>
      <span className="text-[8px] tracking-[0.2em] uppercase text-neutral-700 font-mono">
        {label}
      </span>
      {format ? (
        <span className="text-[7px] tabular-nums text-neutral-500 font-mono leading-none">
          {format(value)}
        </span>
      ) : null}
    </div>
  );
}

export function Fader({
  label,
  value,
  onChange,
  height = 76,
  format,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  height?: number;
  format?: (v: number) => string;
}) {
  const handlers = useVerticalDrag(value, onChange, height);
  const dotTop = `calc(${(1 - value) * 100}% - 4px)`;
  return (
    <div className="flex flex-col items-center gap-1 select-none">
      <div
        className="relative cursor-ns-resize text-neutral-900"
        style={{ width: 14, height, touchAction: "none" }}
        onPointerDown={handlers.onPointerDown}
        onPointerMove={handlers.onPointerMove}
        onPointerUp={handlers.onPointerUp}
      >
        <div className="absolute left-1/2 top-0 bottom-0 -translate-x-1/2 w-px bg-current" />
        <div
          className="absolute left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-current"
          style={{ top: dotTop }}
        />
      </div>
      <span className="text-[8px] tracking-[0.2em] uppercase text-neutral-700 font-mono">
        {label}
      </span>
      {format ? (
        <span className="text-[7px] tabular-nums text-neutral-500 font-mono leading-none">
          {format(value)}
        </span>
      ) : null}
    </div>
  );
}

export function Selector<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="flex border border-neutral-900 rounded-md overflow-hidden">
        {options.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(opt)}
            className={`px-2 py-1 text-[8px] tracking-[0.18em] uppercase font-mono border-l border-neutral-900 first:border-l-0 transition-colors ${
              value === opt
                ? "bg-neutral-900 text-white"
                : "bg-white text-neutral-700 hover:bg-neutral-100"
            }`}
          >
            {opt.slice(0, 3)}
          </button>
        ))}
      </div>
      <span className="text-[8px] tracking-[0.2em] uppercase text-neutral-700 font-mono">
        {label}
      </span>
    </div>
  );
}

export function Rivet({ pos }: { pos: "tl" | "tr" | "bl" | "br" }) {
  const cls = {
    tl: "top-1.5 left-1.5",
    tr: "top-1.5 right-1.5",
    bl: "bottom-1.5 left-1.5",
    br: "bottom-1.5 right-1.5",
  }[pos];
  return (
    <span
      aria-hidden="true"
      className={`absolute ${cls} h-1.5 w-1.5 rounded-full border border-neutral-900 bg-white`}
    />
  );
}

export function PowerButton({
  on,
  onClick,
  ready,
}: {
  on: boolean;
  onClick: () => void;
  ready: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!ready}
      aria-pressed={on}
      aria-label={on ? "Stop synth engine" : "Start synth engine"}
      className="relative flex items-center justify-center transition-transform active:scale-95"
      style={{ width: 64, height: 64 }}
    >
      <span className="absolute inset-0 rounded-full border border-neutral-900 bg-white" />
      <span
        className="absolute inset-2 rounded-full transition-all"
        style={{
          background: on
            ? "radial-gradient(circle at 35% 30%, #ff6868, #c92626 70%)"
            : "radial-gradient(circle at 35% 30%, #f3f3f3, #c8c8c8 70%)",
          boxShadow: on
            ? "0 0 16px rgba(220,40,40,0.45), inset 0 1px 1px rgba(255,255,255,0.5)"
            : "inset 0 1px 1px rgba(255,255,255,0.5)",
        }}
      />
      <span
        className="relative z-10 text-[8px] tracking-[0.28em] uppercase font-mono"
        style={{ color: on ? "white" : "#525252" }}
      >
        {on ? "ON" : "OFF"}
      </span>
    </button>
  );
}

export function KeyChip({
  label,
  active,
  wide,
}: {
  label: string;
  active?: boolean;
  wide?: boolean;
}) {
  return (
    <span
      className={`inline-flex h-4 items-center justify-center rounded-[3px] border px-1 text-[7px] tracking-normal font-mono ${
        wide ? "min-w-[24px]" : "min-w-[16px]"
      } ${
        active
          ? "border-neutral-900 bg-neutral-900 text-white"
          : "border-neutral-400 text-neutral-500 bg-white"
      }`}
    >
      {label}
    </span>
  );
}
