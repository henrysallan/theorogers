// QWERTY → MIDI semitone offset from C in the current base octave. Matches
// the Logic Pro / GarageBand "typing keyboard" layout from the reference.
//
//     1  2  3  4  5  6  7  8        <- pitch bend (1/2) / modulation (3-8)
//   tab  W  E     T  Y  U     O  P  <- black keys (top row)
//        A  S  D  F  G  H  J  K  L ; '   <- white keys
//        Z  X  C  V                  <- octave (Z/X) / velocity (C/V)
//
export const NOTE_KEYS: Readonly<Record<string, number>> = {
  a: 0,   // C
  w: 1,   // C#
  s: 2,   // D
  e: 3,   // D#
  d: 4,   // E
  f: 5,   // F
  t: 6,   // F#
  g: 7,   // G
  y: 8,   // G#
  h: 9,   // A
  u: 10,  // A#
  j: 11,  // B
  k: 12,  // C (next octave)
  o: 13,  // C#
  l: 14,  // D
  p: 15,  // D#
  ";": 16, // E
  "'": 17, // F
};

// Modifier keys the synth consumes while the engine is active.
export const MODIFIER_KEYS: ReadonlySet<string> = new Set([
  "z", "x",                          // octave −/+
  "c", "v",                          // velocity −/+
  "1", "2",                          // pitch bend down / up
  "3", "4", "5", "6", "7", "8",      // modulation level
  "Tab",                             // sustain (held)
]);

const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"] as const;

export function keyToNote(key: string, baseOctave: number): string | null {
  const offset = NOTE_KEYS[key];
  if (offset === undefined) return null;
  const oct = baseOctave + Math.floor(offset / 12);
  const semi = offset % 12;
  return `${NOTE_NAMES[semi]}${oct}`;
}

// On-screen keyboard layout. WHITE_KEYS go left-to-right; BLACK_KEY_BY_GAP
// places a black key into the seam *after* the white-key at that index. Gaps
// without a black key (E→F, B→C) are absent — matching real piano geometry.
export const WHITE_KEYS: readonly string[] = [
  "a", "s", "d", "f", "g", "h", "j", "k", "l", ";", "'",
];

export const BLACK_KEY_BY_GAP: Readonly<Record<number, string>> = {
  0: "w", // a–s
  1: "e", // s–d
  3: "t", // f–g
  4: "y", // g–h
  5: "u", // h–j
  7: "o", // k–l
  8: "p", // l–;
};

export function displayKey(k: string): string {
  if (k === "Tab") return "TAB";
  if (k === ";") return ";";
  if (k === "'") return "'";
  return k.toUpperCase();
}
