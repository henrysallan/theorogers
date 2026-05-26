"use client";

import { useEffect, useRef } from "react";
import type { SynthEngine } from "./engine";

type ScreenStatus = {
  octave: number;
  velocity: number;
  bend: number;
  modulation: number;
  sustain: boolean;
  waveform: string;
  reverbPct: number;
};

export default function Screen({
  engine,
  active,
  status,
}: {
  engine: SynthEngine | null;
  active: boolean;
  status: ScreenStatus;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    const syncSize = () => {
      const dpr = window.devicePixelRatio || 1;
      const r = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.round(r.width * dpr));
      const h = Math.max(1, Math.round(r.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };

    const draw = () => {
      syncSize();
      const w = canvas.width;
      const h = canvas.height;

      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, w, h);

      // Faint centre line
      ctx.strokeStyle = "rgba(255,255,255,0.06)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      if (engine && active) {
        const data = engine.analyser.getValue();
        ctx.strokeStyle = "rgba(255,255,255,0.85)";
        ctx.lineWidth = Math.max(1, window.devicePixelRatio || 1);
        ctx.beginPath();
        for (let i = 0; i < data.length; i++) {
          const x = (i / (data.length - 1)) * w;
          const y = h / 2 + (data[i] as number) * (h * 0.42);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      } else {
        // Idle pattern: dashed vertical grid
        ctx.strokeStyle = "rgba(255,255,255,0.10)";
        ctx.setLineDash([2, 6]);
        const cols = 8;
        for (let i = 1; i < cols; i++) {
          const x = (i / cols) * w;
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }
        ctx.setLineDash([]);
      }

      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [engine, active]);

  return (
    <div className="rounded-md bg-black overflow-hidden border border-neutral-900 font-mono">
      <div className="flex items-center justify-between px-2.5 py-1 text-[8px] tracking-[0.22em] uppercase text-white">
        <span>{status.waveform}</span>
        <span className="flex items-center gap-2 text-white/70">
          <span>REVERB {Math.round(status.reverbPct * 100)}%</span>
          {status.sustain ? <span className="text-white">SUS</span> : null}
          <span
            className="inline-block h-1.5 w-1.5 rounded-full bg-red-500 transition-opacity"
            style={{ opacity: active ? 1 : 0.25 }}
            aria-hidden="true"
          />
        </span>
      </div>
      <canvas ref={canvasRef} className="block w-full" style={{ height: 104 }} />
      <div className="flex items-center justify-between px-2.5 py-1 text-[8px] tracking-[0.22em] uppercase text-white/70">
        <span>OCT C{status.octave}</span>
        <span>VEL {status.velocity}</span>
        <span>
          BEND {status.bend > 0 ? "+" : ""}
          {status.bend.toFixed(0)}
        </span>
        <span>MOD {Math.round(status.modulation * 100)}%</span>
      </div>
    </div>
  );
}
