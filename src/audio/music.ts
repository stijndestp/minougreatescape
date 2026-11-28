/**
 * Achtergrondmuziek: eigen, nieuwe melodieën (geen bestaande liedjes), opgebouwd uit
 * synthesizertonen. Elke track is een lus van een paar maten die steeds herhaalt.
 *
 *  - `theme`  vrolijk Sinterklaas-deuntje onder de hele game (klokkenspel, hoempa-bas, belletjes)
 *  - `waltz`  romantische wals tijdens de hereniging in Delft
 *
 * Een melodie aanpassen: wijzig de noten in `THEME` (noot + lengte in tellen, "-" is een rust).
 */

type ToneFn = (c: AudioContext, dest: AudioNode, freq: number, start: number, dur: number, type: OscillatorType, vol: number, slideTo?: number) => void;
type NoiseFn = (c: AudioContext, dest: AudioNode, start: number, dur: number, vol: number, filter: BiquadFilterType, f0: number, f1?: number, q?: number) => void;

export interface Track {
  barSeconds: number;
  scheduleBar: (c: AudioContext, dest: AudioNode, t0: number, bar: number, tone: ToneFn, noise: NoiseFn) => void;
}

const SEMI: Record<string, number> = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };

/** "A4" → 440, "Bb4" → 466.2, "F#3" … */
export function note(name: string): number {
  const m = /^([A-G])(b|#)?(\d)$/.exec(name);
  if (!m) return 0;
  const n = SEMI[m[1]] + (m[2] === "b" ? -1 : m[2] === "#" ? 1 : 0) + (Number(m[3]) - 4) * 12;
  return 440 * Math.pow(2, n / 12);
}

// --- theme: vrolijk Sinterklaas-deuntje in F, 4/4 ---

/** Per maat: akkoord (bas-grondtoon + drieklank) en melodie als [noot, tellen]. */
const THEME: { root: string; chord: string[]; melody: [string, number][] }[] = [
  { root: "F2", chord: ["A3", "C4", "F4"], melody: [["C5", 1], ["A4", 0.5], ["C5", 0.5], ["F5", 1], ["C5", 1]] },
  { root: "C2", chord: ["Bb3", "C4", "E4"], melody: [["D5", 1], ["C5", 0.5], ["Bb4", 0.5], ["A4", 1], ["G4", 1]] },
  { root: "F2", chord: ["A3", "C4", "F4"], melody: [["A4", 0.5], ["Bb4", 0.5], ["C5", 1], ["D5", 0.5], ["C5", 0.5], ["A4", 1]] },
  { root: "C2", chord: ["G3", "C4", "E4"], melody: [["G4", 1], ["A4", 0.5], ["G4", 0.5], ["E4", 2]] },
  { root: "F2", chord: ["A3", "C4", "F4"], melody: [["C5", 1], ["A4", 0.5], ["C5", 0.5], ["F5", 1], ["A5", 1]] },
  { root: "Bb1", chord: ["Bb3", "D4", "F4"], melody: [["G5", 1], ["F5", 0.5], ["D5", 0.5], ["Bb4", 1], ["D5", 1]] },
  { root: "C2", chord: ["Bb3", "C4", "E4"], melody: [["C5", 1], ["E5", 0.5], ["G5", 0.5], ["E5", 1], ["Bb4", 1]] },
  { root: "F2", chord: ["A3", "C4", "F4"], melody: [["A4", 1], ["C5", 1], ["F5", 1.5], ["-", 0.5]] },
];
const THEME_BEAT = 60 / 116;

const theme: Track = {
  barSeconds: THEME_BEAT * 4,
  scheduleBar(c, d, t0, bar, tone, noise) {
    const m = THEME[bar % THEME.length];
    const b = THEME_BEAT;
    // hoempa: bas op 1 en 3 (op 3 de kwint), akkoordje op 2 en 4
    const root = note(m.root);
    tone(c, d, root, t0, b * 0.8, "sine", 0.22);
    tone(c, d, root * 1.5, t0 + 2 * b, b * 0.8, "sine", 0.18);
    [1, 3].forEach((beat) => m.chord.forEach((n) => tone(c, d, note(n), t0 + beat * b, b * 0.4, "triangle", 0.035)));
    // belletjes op de achtertellen
    for (let i = 0; i < 4; i++) noise(c, d, t0 + (i + 0.5) * b, 0.07, 0.025, "highpass", 7000);
    // melodie als klokkenspel: triangle met een zacht octaafje erboven
    let at = 0;
    m.melody.forEach(([n, beats]) => {
      if (n !== "-") {
        const f = note(n);
        tone(c, d, f, t0 + at * b, Math.max(0.25, beats * b * 0.9), "triangle", 0.11);
        tone(c, d, f * 2, t0 + at * b, 0.22, "sine", 0.03);
      }
      at += beats;
    });
  },
};

// --- waltz: de romantische walslus uit de finale (4 akkoorden, arpeggio + melodie) ---

const CHORDS = [
  [261.6, 329.6, 392.0], // C
  [220.0, 261.6, 329.6], // Am
  [174.6, 220.0, 261.6], // F
  [196.0, 246.9, 293.7], // G
];
const MELODY = [659.3, 587.3, 523.3, 587.3, 659.3, 784.0, 659.3, 523.3, 440.0, 523.3, 587.3, 523.3];
const WALTZ_BAR = 1.8;

const waltz: Track = {
  barSeconds: WALTZ_BAR,
  scheduleBar(c, d, t0, bar, tone) {
    const chord = CHORDS[bar % 4];
    chord.forEach((f, i) => tone(c, d, f / 2, t0 + (i * WALTZ_BAR) / 3, WALTZ_BAR / 3 + 0.15, "triangle", 0.2));
    for (let n = 0; n < 3; n++) {
      const f = MELODY[(bar * 3 + n) % MELODY.length];
      tone(c, d, f, t0 + (n * WALTZ_BAR) / 3, WALTZ_BAR / 3 + 0.1, "sine", 0.18);
    }
  },
};

export const TRACKS = { theme, waltz } satisfies Record<string, Track>;
export type TrackId = keyof typeof TRACKS;
