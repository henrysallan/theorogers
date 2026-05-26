"use client";

import { BLACK_KEY_BY_GAP, WHITE_KEYS, displayKey } from "./keymap";

// On-screen piano. Tap a key to play; pressed state is driven by the parent
// (so QWERTY presses also light up the visual keys). Pointer capture keeps
// the touch held while the finger drags off the key.
export default function Keyboard({
  active,
  pressed,
  onPress,
  onRelease,
}: {
  active: boolean;
  pressed: ReadonlySet<string>;
  onPress: (key: string) => void;
  onRelease: (key: string) => void;
}) {
  const whiteCount = WHITE_KEYS.length;

  const handlers = (k: string) => ({
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      if (!active) return;
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      onPress(k);
    },
    onPointerUp: (e: React.PointerEvent<HTMLButtonElement>) => {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      onRelease(k);
    },
    onPointerCancel: () => onRelease(k),
  });

  return (
    <div
      className="relative w-full select-none"
      style={{ height: 110, touchAction: "none" }}
    >
      {/* White keys */}
      <div className="absolute inset-0 flex gap-px">
        {WHITE_KEYS.map((k) => {
          const isPressed = pressed.has(k);
          return (
            <button
              key={k}
              type="button"
              disabled={!active}
              {...handlers(k)}
              className={`flex-1 flex flex-col items-center justify-end pb-2 rounded-b-md border border-neutral-900 transition-colors ${
                isPressed ? "bg-neutral-200" : "bg-white"
              } ${active ? "" : "opacity-60"}`}
            >
              <span className="text-[10px] tracking-[0.18em] uppercase text-neutral-700 font-mono">
                {displayKey(k)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Black keys overlaid on the seam between adjacent white keys */}
      <div className="absolute inset-0 pointer-events-none">
        {Object.entries(BLACK_KEY_BY_GAP).map(([gapStr, k]) => {
          const gap = Number(gapStr);
          const leftPct = ((gap + 1) / whiteCount) * 100;
          const isPressed = pressed.has(k);
          return (
            <button
              key={k}
              type="button"
              disabled={!active}
              {...handlers(k)}
              className={`absolute -translate-x-1/2 pointer-events-auto rounded-b-md border border-neutral-900 flex items-end justify-center pb-1 transition-colors ${
                isPressed ? "bg-neutral-700" : "bg-neutral-900"
              } ${active ? "" : "opacity-60"}`}
              style={{
                left: `${leftPct}%`,
                top: 0,
                width: `${(100 / whiteCount) * 0.62}%`,
                height: "62%",
                zIndex: 2,
              }}
            >
              <span className="text-[9px] tracking-[0.18em] uppercase text-white font-mono">
                {displayKey(k)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
