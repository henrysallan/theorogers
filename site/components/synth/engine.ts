import * as Tone from "tone";

export type Waveform = "sine" | "sawtooth" | "square" | "triangle";
export type NoiseType = "white" | "pink" | "brown";

// Signal graph:
//
//   PolySynth(Synth) ─┐
//                     ├─► Filter ─► Chorus ─► Reverb ─► Volume ─► Destination
//      Noise ─► Gain ─┘                                  │
//                                                        └─► Waveform (analyser)
//
// LFO ─► LFOGain ─► Filter.frequency  (additive modulation around the cutoff)
//
export class SynthEngine {
  private synth: Tone.PolySynth<Tone.Synth>;
  private noise: Tone.Noise;
  private noiseGain: Tone.Gain;
  private filter: Tone.Filter;
  private lfo: Tone.LFO;
  private lfoGain: Tone.Gain;
  private chorus: Tone.Chorus;
  private reverb: Tone.Reverb;
  private master: Tone.Volume;
  readonly analyser: Tone.Waveform;

  private cutoff = 2400;
  private lfoDepth = 0;
  private sustainOn = false;
  private heldNotes = new Set<string>();
  private sustainedNotes = new Set<string>();
  private running = false;

  constructor() {
    this.synth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: "sawtooth" },
      envelope: { attack: 0.02, decay: 0.18, sustain: 0.7, release: 0.4 },
    });
    this.synth.maxPolyphony = 16;

    this.noise = new Tone.Noise("white");
    this.noiseGain = new Tone.Gain(0);

    this.filter = new Tone.Filter({
      frequency: this.cutoff,
      type: "lowpass",
      Q: 1,
      rolloff: -24,
    });

    this.lfo = new Tone.LFO({ frequency: 4, min: -1, max: 1, type: "sine" });
    this.lfoGain = new Tone.Gain(0);

    this.chorus = new Tone.Chorus({ frequency: 2.5, depth: 0.7, delayTime: 4 });
    this.chorus.wet.value = 0;
    this.chorus.start();

    this.reverb = new Tone.Reverb({ decay: 2.5, preDelay: 0.02, wet: 0.2 });

    this.master = new Tone.Volume(-6);
    this.analyser = new Tone.Waveform(1024);

    // Wire up
    this.synth.connect(this.filter);
    this.noise.connect(this.noiseGain);
    this.noiseGain.connect(this.filter);
    this.filter.chain(this.chorus, this.reverb, this.master, Tone.getDestination());
    this.master.connect(this.analyser);

    // LFO sums into filter.frequency through a gain (gain = cutoff*depth)
    this.lfo.connect(this.lfoGain);
    this.lfoGain.connect(this.filter.frequency);
    this.lfo.start();
  }

  async start(): Promise<void> {
    if (this.running) return;
    await Tone.start();
    this.noise.start();
    this.running = true;
  }

  stop(): void {
    if (!this.running) return;
    this.releaseAll();
    this.noise.stop();
    this.running = false;
  }

  dispose(): void {
    this.stop();
    [
      this.synth, this.noise, this.noiseGain, this.filter,
      this.lfo, this.lfoGain, this.chorus, this.reverb,
      this.master, this.analyser,
    ].forEach((n) => n.dispose());
  }

  // ── Notes ────────────────────────────────────────────────────────────────
  noteOn(note: string, velocity = 0.8): void {
    this.synth.triggerAttack(note, undefined, velocity);
    this.heldNotes.add(note);
  }

  noteOff(note: string): void {
    this.heldNotes.delete(note);
    if (this.sustainOn) {
      this.sustainedNotes.add(note);
    } else {
      this.synth.triggerRelease(note);
    }
  }

  releaseAll(): void {
    this.synth.releaseAll();
    this.heldNotes.clear();
    this.sustainedNotes.clear();
  }

  setSustain(on: boolean): void {
    this.sustainOn = on;
    if (!on) {
      this.sustainedNotes.forEach((n) => {
        if (!this.heldNotes.has(n)) this.synth.triggerRelease(n);
      });
      this.sustainedNotes.clear();
    }
  }

  // ── Params ───────────────────────────────────────────────────────────────
  setWaveform(w: Waveform): void {
    this.synth.set({ oscillator: { type: w } });
  }
  setAttack(s: number): void { this.synth.set({ envelope: { attack: s } }); }
  setDecay(s: number): void { this.synth.set({ envelope: { decay: s } }); }
  setSustainLevel(s: number): void { this.synth.set({ envelope: { sustain: s } }); }
  setRelease(s: number): void { this.synth.set({ envelope: { release: s } }); }

  setCutoff(hz: number): void {
    this.cutoff = hz;
    this.filter.frequency.value = hz;
    this.updateLFOGain();
  }
  setResonance(q: number): void { this.filter.Q.value = q; }

  setLFORate(hz: number): void { this.lfo.frequency.value = hz; }
  setLFODepth(d: number): void {
    this.lfoDepth = d;
    this.updateLFOGain();
  }
  private updateLFOGain(): void {
    // ±1 LFO * (cutoff*depth) hits ±cutoff at depth=1, 0 at depth=0.
    this.lfoGain.gain.value = this.cutoff * this.lfoDepth;
  }

  setNoiseType(t: NoiseType): void { this.noise.type = t; }
  setNoiseMix(g: number): void { this.noiseGain.gain.value = g; }

  setChorusWet(w: number): void { this.chorus.wet.value = w; }
  setReverbWet(w: number): void { this.reverb.wet.value = w; }
  setVolume(db: number): void { this.master.volume.value = db; }

  setBendSemitones(s: number): void {
    this.synth.set({ detune: s * 100 });
  }
}
