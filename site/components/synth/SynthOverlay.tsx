"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Fader,
  KeyChip,
  Knob,
  PowerButton,
  Rivet,
  Selector,
} from "./controls";
import { SynthEngine, type NoiseType, type Waveform } from "./engine";
import Keyboard from "./Keyboard";
import { NOTE_KEYS, keyToNote } from "./keymap";
import Screen from "./Screen";

const WAVEFORMS = ["sine", "sawtooth", "square", "triangle"] as const;
const NOISE_TYPES = ["white", "pink", "brown"] as const;
const MOD_KEYS = ["3", "4", "5", "6", "7", "8"] as const;

// Normalized 0..1 → real param value. Log-curved for frequency-style controls
// so the bottom of the knob sweep has useful resolution.
const expo = (v: number, min: number, max: number) =>
  min * Math.pow(max / min, v);

type Props = {
  onClose: () => void;
  onEngineChange: (active: boolean) => void;
  isMobile: boolean;
};

export default function SynthOverlay({
  onClose,
  onEngineChange,
  isMobile,
}: Props) {
  // ── Engine lifecycle ────────────────────────────────────────────────────
  const engineRef = useRef<SynthEngine | null>(null);
  const [engineReady, setEngineReady] = useState(false);
  const [powerOn, setPowerOn] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Tick mounted on next frame so the panel fades in.
    requestAnimationFrame(() => setMounted(true));
    const e = new SynthEngine();
    engineRef.current = e;
    setEngineReady(true);
    return () => {
      e.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    onEngineChange(powerOn);
    // On unmount (panel closed via ESC), reset the parent's flag so the
    // site's L/C/A shortcuts can fire again.
    return () => onEngineChange(false);
  }, [powerOn, onEngineChange]);

  const togglePower = useCallback(async () => {
    const e = engineRef.current;
    if (!e) return;
    if (powerOn) {
      e.stop();
      setPowerOn(false);
    } else {
      await e.start();
      setPowerOn(true);
    }
  }, [powerOn]);

  // ── Patch state (0..1 normalized) ───────────────────────────────────────
  const [waveform, setWaveform] = useState<Waveform>("sawtooth");
  const [noiseType, setNoiseType] = useState<NoiseType>("white");
  const [attack, setAttack] = useState(0.12);
  const [decay, setDecay] = useState(0.32);
  const [sustainLevel, setSustainLevel] = useState(0.72);
  const [release, setRelease] = useState(0.34);
  const [cutoff, setCutoff] = useState(0.7);
  const [resonance, setResonance] = useState(0.15);
  const [lfoRate, setLfoRate] = useState(0.25);
  const [lfoDepth, setLfoDepth] = useState(0);
  const [noiseMix, setNoiseMix] = useState(0);
  const [chorusWet, setChorusWet] = useState(0);
  const [reverbWet, setReverbWet] = useState(0.25);
  const [volume, setVolume] = useState(0.7);

  // ── Performance state ───────────────────────────────────────────────────
  const [octave, setOctave] = useState(4);
  const [velocity, setVelocity] = useState(98);
  const [bend, setBend] = useState(0); // semitones
  const [modulation, setModulation] = useState(0); // 0..1
  const [sustain, setSustain] = useState(false);
  const [pressed, setPressed] = useState<Set<string>>(() => new Set());

  // ── Param sync (UI → engine), one effect per param ──────────────────────
  useEffect(() => { engineRef.current?.setWaveform(waveform); }, [waveform]);
  useEffect(() => { engineRef.current?.setNoiseType(noiseType); }, [noiseType]);
  useEffect(() => { engineRef.current?.setAttack(expo(attack, 0.002, 2)); }, [attack]);
  useEffect(() => { engineRef.current?.setDecay(expo(decay, 0.005, 3)); }, [decay]);
  useEffect(() => { engineRef.current?.setSustainLevel(sustainLevel); }, [sustainLevel]);
  useEffect(() => { engineRef.current?.setRelease(expo(release, 0.005, 5)); }, [release]);
  useEffect(() => { engineRef.current?.setCutoff(expo(cutoff, 40, 18000)); }, [cutoff]);
  useEffect(() => { engineRef.current?.setResonance(expo(resonance, 0.5, 20)); }, [resonance]);
  useEffect(() => { engineRef.current?.setLFORate(expo(lfoRate, 0.05, 20)); }, [lfoRate]);
  useEffect(() => { engineRef.current?.setLFODepth(lfoDepth); }, [lfoDepth]);
  useEffect(() => { engineRef.current?.setNoiseMix(noiseMix * 0.4); }, [noiseMix]);
  useEffect(() => { engineRef.current?.setChorusWet(chorusWet); }, [chorusWet]);
  useEffect(() => { engineRef.current?.setReverbWet(reverbWet); }, [reverbWet]);
  useEffect(() => {
    // 0 → mute, 1 → +6 dB, with a useful curve in between
    const db = volume === 0 ? -100 : -48 + volume * 54;
    engineRef.current?.setVolume(db);
  }, [volume]);
  useEffect(() => { engineRef.current?.setBendSemitones(bend); }, [bend]);

  // ── Refs so the keyboard listener doesn't re-attach on every state tick
  const octaveRef = useRef(octave);
  const velocityRef = useRef(velocity);
  useEffect(() => { octaveRef.current = octave; }, [octave]);
  useEffect(() => { velocityRef.current = velocity; }, [velocity]);

  // Map of QWERTY key → currently sounding note. Keeps release accurate
  // even if the user shifts octave (Z/X) while a note is held.
  const heldKeyToNoteRef = useRef<Map<string, string>>(new Map());

  const playKey = useCallback((k: string) => {
    const e = engineRef.current;
    if (!e || heldKeyToNoteRef.current.has(k)) return;
    const note = keyToNote(k, octaveRef.current);
    if (!note) return;
    heldKeyToNoteRef.current.set(k, note);
    e.noteOn(note, velocityRef.current / 127);
    setPressed((prev) => {
      if (prev.has(k)) return prev;
      const next = new Set(prev);
      next.add(k);
      return next;
    });
  }, []);

  const releaseKey = useCallback((k: string) => {
    const e = engineRef.current;
    if (!e) return;
    const note = heldKeyToNoteRef.current.get(k);
    heldKeyToNoteRef.current.delete(k);
    if (note) e.noteOff(note);
    setPressed((prev) => {
      if (!prev.has(k)) return prev;
      const next = new Set(prev);
      next.delete(k);
      return next;
    });
  }, []);

  // ── Window keyboard (only while engine is on) ───────────────────────────
  useEffect(() => {
    if (!powerOn) return;

    const onDown = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;

      if (e.key === "Tab") {
        e.preventDefault();
        if (!e.repeat) {
          engineRef.current?.setSustain(true);
          setSustain(true);
        }
        return;
      }
      if (e.key === "Escape") return; // let the parent handle ESC

      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;

      if (k === "z") { e.preventDefault(); if (!e.repeat) setOctave((o) => Math.max(0, o - 1)); return; }
      if (k === "x") { e.preventDefault(); if (!e.repeat) setOctave((o) => Math.min(8, o + 1)); return; }
      if (k === "c") { e.preventDefault(); if (!e.repeat) setVelocity((v) => Math.max(1, v - 8)); return; }
      if (k === "v") { e.preventDefault(); if (!e.repeat) setVelocity((v) => Math.min(127, v + 8)); return; }
      if (k === "1") { e.preventDefault(); if (!e.repeat) setBend(-2); return; }
      if (k === "2") { e.preventDefault(); if (!e.repeat) setBend(2); return; }
      if (MOD_KEYS.includes(k as (typeof MOD_KEYS)[number])) {
        e.preventDefault();
        if (!e.repeat) {
          const m = (parseInt(k) - 3) / 5;
          setModulation(m);
          setLfoDepth(m);
        }
        return;
      }
      if (NOTE_KEYS[k] !== undefined) {
        e.preventDefault();
        if (!e.repeat) playKey(k);
      }
    };

    const onUp = (e: KeyboardEvent) => {
      if (e.key === "Tab") {
        engineRef.current?.setSustain(false);
        setSustain(false);
        return;
      }
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (k === "1" || k === "2") {
        setBend(0);
        return;
      }
      if (NOTE_KEYS[k] !== undefined) releaseKey(k);
    };

    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
      // Release every held note when the engine flips off.
      heldKeyToNoteRef.current.forEach((note) => {
        engineRef.current?.noteOff(note);
      });
      heldKeyToNoteRef.current.clear();
      setPressed(new Set());
      setSustain(false);
      setBend(0);
    };
  }, [powerOn, playKey, releaseKey]);

  // ── Display helpers ─────────────────────────────────────────────────────
  const fmtSec = (norm: number, min: number, max: number) => {
    const s = expo(norm, min, max);
    return s < 1 ? `${(s * 1000).toFixed(0)}ms` : `${s.toFixed(1)}s`;
  };
  const fmtHz = (norm: number, min: number, max: number) => {
    const v = expo(norm, min, max);
    return v >= 1000 ? `${(v / 1000).toFixed(1)}k` : `${v.toFixed(0)}`;
  };
  const fmtPct = (v: number) => `${Math.round(v * 100)}%`;
  const fmtDb = (v: number) => {
    if (v === 0) return "−∞";
    const db = -48 + v * 54;
    return `${db > 0 ? "+" : ""}${db.toFixed(0)}dB`;
  };

  const modLevel = Math.round(modulation * 5) + 3; // 3..8 corresponding to the chip lit

  return (
    <div
      className="fixed inset-0 z-[1200] flex items-start justify-center overflow-y-auto px-3 py-6 sm:py-10"
      style={{
        backgroundColor: "rgba(255,255,255,0.94)",
        backdropFilter: "blur(2px)",
        WebkitBackdropFilter: "blur(2px)",
        opacity: mounted ? 1 : 0,
        transition: "opacity 280ms ease",
      }}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[860px] bg-white border border-neutral-900 rounded-2xl px-5 sm:px-7 pt-5 pb-5 sm:pb-6"
        style={{ boxShadow: "0 8px 32px -8px rgba(0,0,0,0.18)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <Rivet pos="tl" />
        <Rivet pos="tr" />
        <Rivet pos="bl" />
        <Rivet pos="br" />

        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3 font-mono">
            <span className="text-[12px] tracking-[0.28em] uppercase text-neutral-900">
              THEO-01
            </span>
            <span className="hidden sm:inline text-[9px] tracking-[0.25em] uppercase text-neutral-400">
              SUBTRACTIVE POLY · v1.0
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-1.5 text-neutral-500 hover:text-neutral-900 transition-colors font-mono"
            aria-label="Close synth"
          >
            <span className="flex h-4 w-6 items-center justify-center rounded-[3px] border border-neutral-400 text-[7px] tracking-normal">
              ESC
            </span>
            <span className="text-[9px] tracking-[0.28em] uppercase">CLOSE</span>
          </button>
        </div>

        {/* Top row: power + screen */}
        <div
          className="grid gap-3 sm:gap-4"
          style={{ gridTemplateColumns: isMobile ? "1fr" : "auto 1fr" }}
        >
          <div className="flex sm:flex-col items-center justify-center gap-2 sm:gap-3 order-2 sm:order-1">
            <PowerButton on={powerOn} onClick={togglePower} ready={engineReady} />
            <span className="text-[8px] tracking-[0.28em] uppercase text-neutral-500 font-mono">
              POWER
            </span>
          </div>
          <div className="order-1 sm:order-2">
            <Screen
              engine={engineRef.current}
              active={powerOn}
              status={{
                octave,
                velocity,
                bend,
                modulation,
                sustain,
                waveform: waveform.toUpperCase(),
                reverbPct: reverbWet,
              }}
            />
          </div>
        </div>

        {/* Control sections */}
        <div className={`mt-4 grid gap-3 ${isMobile ? "grid-cols-1" : "grid-cols-3"}`}>
          <Section title="OSCILLATOR">
            <Selector label="WAVE" options={WAVEFORMS} value={waveform} onChange={setWaveform} />
            <Knob label="NOISE" value={noiseMix} onChange={setNoiseMix} format={fmtPct} />
            <Selector label="NOISE TYPE" options={NOISE_TYPES} value={noiseType} onChange={setNoiseType} />
          </Section>
          <Section title="ENVELOPE">
            <Knob label="A" value={attack} onChange={setAttack} format={(v) => fmtSec(v, 0.002, 2)} />
            <Knob label="D" value={decay} onChange={setDecay} format={(v) => fmtSec(v, 0.005, 3)} />
            <Knob label="S" value={sustainLevel} onChange={setSustainLevel} format={fmtPct} />
            <Knob label="R" value={release} onChange={setRelease} format={(v) => fmtSec(v, 0.005, 5)} />
          </Section>
          <Section title="FILTER">
            <Knob label="CUTOFF" value={cutoff} onChange={setCutoff} format={(v) => `${fmtHz(v, 40, 18000)}Hz`} />
            <Knob label="Q" value={resonance} onChange={setResonance} format={(v) => expo(v, 0.5, 20).toFixed(1)} />
          </Section>
          <Section title="LFO">
            <Knob label="RATE" value={lfoRate} onChange={setLfoRate} format={(v) => `${expo(v, 0.05, 20).toFixed(2)}Hz`} />
            <Knob label="DEPTH" value={lfoDepth} onChange={setLfoDepth} format={fmtPct} />
          </Section>
          <Section title="FX">
            <Knob label="CHORUS" value={chorusWet} onChange={setChorusWet} format={fmtPct} />
            <Knob label="REVERB" value={reverbWet} onChange={setReverbWet} format={fmtPct} />
          </Section>
          <Section title="OUTPUT">
            <Fader label="VOLUME" value={volume} onChange={setVolume} format={fmtDb} />
          </Section>
        </div>

        {/* Keyboard + performance pads */}
        <div className="mt-4 rounded-md border border-neutral-900 p-3">
          <Keyboard active={powerOn} pressed={pressed} onPress={playKey} onRelease={releaseKey} />
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-[8px] tracking-[0.2em] uppercase font-mono">
            <Pad label="OCT">
              <KeyChip label="Z" />
              <span className="text-neutral-700 tabular-nums">C{octave}</span>
              <KeyChip label="X" />
            </Pad>
            <Pad label="VEL">
              <KeyChip label="C" />
              <span className="text-neutral-700 tabular-nums w-6 text-center">{velocity}</span>
              <KeyChip label="V" />
            </Pad>
            <Pad label="BEND">
              <KeyChip label="1" active={bend < 0} />
              <KeyChip label="2" active={bend > 0} />
            </Pad>
            <Pad label="MOD">
              {MOD_KEYS.map((d) => (
                <KeyChip key={d} label={d} active={powerOn && modLevel === parseInt(d)} />
              ))}
            </Pad>
            <Pad label="HOLD">
              <KeyChip label="TAB" active={sustain} wide />
            </Pad>
          </div>
          {!powerOn ? (
            <p className="mt-3 text-center text-[9px] tracking-[0.25em] uppercase text-neutral-400 font-mono">
              Press POWER to start the engine
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border border-neutral-900 rounded-md px-3 pt-2 pb-3">
      <div className="text-[8px] tracking-[0.28em] uppercase text-neutral-500 font-mono mb-2">
        {title}
      </div>
      <div className="flex flex-wrap items-end justify-around gap-3">
        {children}
      </div>
    </div>
  );
}

function Pad({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="text-neutral-500">{label}</span>
      {children}
    </span>
  );
}
