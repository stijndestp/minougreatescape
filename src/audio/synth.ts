/**
 * Zelfgemaakt geluid met de Web Audio API (geen bestanden, dus geen rechtenkwesties en offline speelbaar).
 * Alles is veilig: zonder AudioContext, bij een fout of bij gedempt geluid gebeurt er niets.
 * Eén globale demp-instelling (bewaard in localStorage).
 *
 * Welke geluiden waar klinken staat in src/content/ (audio.ts en per locatie `sounds`).
 * De melodieën van de muziek staan in ./music.ts.
 */
import { audioSettings } from "@/content/audio";
import { TRACKS, type TrackId } from "./music";

const MUTE_KEY = "minou-great-escape:muted";

export const SFX_NAMES = [
  "magic", "kiss", "sparkle", "fanfare", "wrong", "stamp",
  "click", "blip", "correct", "lock", "whoosh", "step", "arrive",
  "plop", "zip", "clink", "plate", "drama", "pick", "metal",
  "buzzer", "lift", "chime", "whistle", "choo", "key", "swap",
] as const;
export type SfxName = (typeof SFX_NAMES)[number];
/** Naam van een geluid, of null om het op die plek uit te zetten. */
export type Sound = SfxName | null;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuf: AudioBuffer | null = null;
let muted = false;
let mutedLoaded = false;
const listeners = new Set<() => void>();

function loadMuted() {
  if (mutedLoaded) return;
  mutedLoaded = true;
  try {
    muted = window.localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    muted = false;
  }
}

export function isMuted(): boolean {
  loadMuted();
  return muted;
}

export function subscribeMuted(l: () => void): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function setMuted(value: boolean): void {
  loadMuted();
  muted = value;
  try {
    window.localStorage.setItem(MUTE_KEY, value ? "1" : "0");
  } catch {
    /* geen opslag */
  }
  if (master) master.gain.value = value ? 0 : audioSettings.masterVolume;
  listeners.forEach((l) => l());
}

function audio(): AudioContext | null {
  try {
    if (!ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
      master = ctx.createGain();
      master.gain.value = isMuted() ? 0 : audioSettings.masterVolume;
      master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") void ctx.resume().catch(() => {});
    return ctx;
  } catch {
    return null;
  }
}

// --- bouwstenen ---

function tone(c: AudioContext, dest: AudioNode, freq: number, start: number, dur: number, type: OscillatorType, vol: number, slideTo?: number) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, start);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(vol, start + Math.min(0.02, dur / 3));
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  o.connect(g);
  g.connect(dest);
  o.start(start);
  o.stop(start + dur + 0.05);
}

/** Gefilterde ruis (voor ritsen, voetstapjes, stoom en belletjes). */
function noise(c: AudioContext, dest: AudioNode, start: number, dur: number, vol: number, filter: BiquadFilterType, f0: number, f1?: number, q = 1) {
  if (!noiseBuf || noiseBuf.sampleRate !== c.sampleRate) {
    noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const src = c.createBufferSource();
  src.buffer = noiseBuf;
  src.loop = true;
  const f = c.createBiquadFilter();
  f.type = filter;
  f.Q.value = q;
  f.frequency.setValueAtTime(f0, start);
  if (f1) f.frequency.exponentialRampToValueAtTime(f1, start + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(vol, start + Math.min(0.015, dur / 3));
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  src.connect(f);
  f.connect(g);
  g.connect(dest);
  src.start(start, Math.random() * 0.5);
  src.stop(start + dur + 0.05);
}

/** Fluittoon met vibrato. */
function whistleTone(c: AudioContext, dest: AudioNode, start: number, dur: number) {
  const o = c.createOscillator();
  const lfo = c.createOscillator();
  const depth = c.createGain();
  const g = c.createGain();
  o.type = "sine";
  o.frequency.value = 2400;
  lfo.frequency.value = 28;
  depth.gain.value = 140;
  lfo.connect(depth);
  depth.connect(o.frequency);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(0.12, start + 0.03);
  g.gain.setValueAtTime(0.12, start + dur - 0.05);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  o.connect(g);
  g.connect(dest);
  o.start(start);
  lfo.start(start);
  o.stop(start + dur + 0.05);
  lfo.stop(start + dur + 0.05);
}

let stepCount = 0;

const SFX: Record<SfxName, (c: AudioContext, d: AudioNode, t: number) => void> = {
  // opgaande, glinsterende toonladder
  magic: (c, d, t) => [523, 659, 784, 1047, 1319, 1568, 2093].forEach((f, i) => tone(c, d, f, t + i * 0.09, 0.45, "sine", 0.25)),
  kiss: (c, d, t) => tone(c, d, 900, t, 0.09, "sine", 0.3, 1800),
  sparkle: (c, d, t) => [2093, 2637].forEach((f, i) => tone(c, d, f, t + i * 0.06, 0.18, "triangle", 0.12)),
  fanfare: (c, d, t) => [[523, 0], [523, 0.16], [523, 0.32], [659, 0.5], [784, 0.7], [1047, 0.95]].forEach(([f, o]) => tone(c, d, f, t + o, 0.35, "square", 0.12)),
  // stempel: lage dreun met korte klik, twee keer (de twee strepen)
  stamp: (c, d, t) => [0, 0.4].forEach((o) => { tone(c, d, 160, t + o, 0.18, "sine", 0.35, 60); tone(c, d, 900, t + o, 0.04, "square", 0.1); }),
  // cartoonachtig "wah-wah": twee zakkende tonen, vriendelijk en niet schel
  wrong: (c, d, t) => { tone(c, d, 392, t, 0.28, "triangle", 0.28, 350); tone(c, d, 330, t + 0.3, 0.5, "triangle", 0.28, 230); },
  // zacht tikje bij een knop
  click: (c, d, t) => tone(c, d, 1300, t, 0.035, "sine", 0.12, 900),
  // dialoog "Verder"
  blip: (c, d, t) => tone(c, d, 620, t, 0.07, "sine", 0.14, 880),
  // vrolijk "pling": twee tonen omhoog
  correct: (c, d, t) => { tone(c, d, 784, t, 0.18, "triangle", 0.22); tone(c, d, 1175, t + 0.1, 0.35, "triangle", 0.22); },
  // dof slot-"klonk"
  lock: (c, d, t) => { tone(c, d, 150, t, 0.16, "sine", 0.35, 80); tone(c, d, 420, t, 0.05, "square", 0.06, 300); tone(c, d, 1800, t + 0.06, 0.03, "square", 0.04); },
  // camera zoomt in
  whoosh: (c, d, t) => noise(c, d, t, 0.6, 0.12, "bandpass", 300, 2200, 1.2),
  // voetstapje (links/rechts net iets anders)
  step: (c, d, t) => {
    const lift = stepCount++ % 2 ? 1 : 1.15;
    noise(c, d, t, 0.06, 0.14, "lowpass", 900 * lift);
    tone(c, d, 130 * lift, t, 0.07, "sine", 0.12, 80);
  },
  // aankomst in een stad
  arrive: (c, d, t) => { [1047, 1319, 1568].forEach((f, i) => tone(c, d, f, t + i * 0.08, 0.4, "sine", 0.18)); tone(c, d, 2637, t + 0.26, 0.25, "triangle", 0.06); },
  // voorwerp ploft in de tas, met een klein pling
  plop: (c, d, t) => { tone(c, d, 280, t, 0.12, "sine", 0.32, 900); tone(c, d, 1568, t + 0.12, 0.3, "triangle", 0.12); tone(c, d, 2093, t + 0.2, 0.3, "triangle", 0.1); },
  // twee knoppen die razendsnel van plek wisselen: zoef omhoog, pling terug
  swap: (c, d, t) => {
    noise(c, d, t, 0.2, 0.06, "bandpass", 700, 3200, 1.5);
    tone(c, d, 420, t, 0.14, "triangle", 0.18, 1500);
    tone(c, d, 1500, t + 0.12, 0.16, "sine", 0.12, 820);
  },
  // rits van de koffer, en een klikje van het slot
  zip: (c, d, t) => {
    for (let i = 0; i < 16; i++) noise(c, d, t + i * 0.028, 0.03, 0.09, "bandpass", 2500 + i * 120, undefined, 4);
    tone(c, d, 1600, t + 0.55, 0.04, "square", 0.08);
    tone(c, d, 200, t + 0.55, 0.1, "sine", 0.2, 100);
  },
  // klinkende glazen: proost!
  clink: (c, d, t) => [0, 0.13].forEach((o, i) => { tone(c, d, 2637 + i * 180, t + o, 0.7, "sine", 0.12); tone(c, d, 3951 + i * 200, t + o, 0.45, "sine", 0.05); }),
  // bord wordt op tafel gezet
  plate: (c, d, t) => { tone(c, d, 210, t, 0.14, "sine", 0.3, 110); tone(c, d, 1760, t, 0.35, "sine", 0.06); tone(c, d, 2490, t + 0.01, 0.25, "sine", 0.03); },
  // dramatisch "dum-dum-duuum"
  drama: (c, d, t) => [[196, 0, 0.2], [196, 0.24, 0.2], [155.6, 0.5, 1.0]].forEach(([f, o, dur]) => {
    tone(c, d, f, t + o, dur, "sawtooth", 0.07);
    tone(c, d, f / 2, t + o, dur, "triangle", 0.2);
  }),
  // onderdeel oppakken
  pick: (c, d, t) => tone(c, d, 880, t, 0.06, "triangle", 0.16, 1100),
  // metalen "klik-klonk" van een brugdeel
  metal: (c, d, t) => { tone(c, d, 1400, t, 0.03, "square", 0.08); [520, 830, 1310].forEach((f, i) => tone(c, d, f, t + 0.06, 0.5 - i * 0.1, "triangle", 0.14 - i * 0.03)); },
  // zoemer van de grenspost
  buzzer: (c, d, t) => { tone(c, d, 110, t, 0.45, "square", 0.08); tone(c, d, 116, t, 0.45, "sawtooth", 0.06); },
  // slagboom gaat omhoog
  lift: (c, d, t) => { tone(c, d, 260, t, 0.7, "triangle", 0.12, 520); noise(c, d, t, 0.7, 0.04, "bandpass", 600, 1200, 3); },
  // "ding-dong-ding" van de stationsomroep
  chime: (c, d, t) => [[659, 0], [523, 0.45], [784, 0.9]].forEach(([f, o]) => { tone(c, d, f, t + o, 1.3, "sine", 0.22); tone(c, d, f * 2, t + o, 0.6, "sine", 0.05); }),
  // conducteursfluitje: kort en lang
  whistle: (c, d, t) => { whistleTone(c, d, t, 0.18); whistleTone(c, d, t + 0.3, 0.7); },
  // trein trekt op: "tsjoek-tsjoek", steeds sneller
  choo: (c, d, t) => {
    let o = 0;
    for (let i = 0; i < 10; i++) {
      noise(c, d, t + o, 0.16, i % 2 ? 0.07 : 0.11, "bandpass", 700, 300, 0.8);
      o += Math.max(0.12, 0.34 - i * 0.025);
    }
  },
  // toets van het codeslot
  key: (c, d, t) => { tone(c, d, 1050, t, 0.05, "square", 0.05); tone(c, d, 700, t, 0.06, "sine", 0.1); },
};

function running(): AudioContext | null {
  if (isMuted()) return null;
  const c = audio();
  // Voor de eerste klik mag de browser nog geen geluid maken: niets inplannen
  // (anders klinkt alles tegelijk zodra het geluid vrijkomt).
  if (!c || !master || c.state !== "running") return null;
  return c;
}

export function playSfx(name: string | null | undefined): void {
  if (!name || !(name in SFX)) return;
  const c = running();
  if (!c || !master) return;
  try {
    SFX[name as SfxName](c, master, c.currentTime + 0.01);
  } catch {
    /* geluid is nooit essentieel */
  }
}

/** Speelt een geluid na `ms`; geeft een functie terug om het te annuleren. */
export function playSfxLater(name: Sound, ms: number): () => void {
  if (!name) return () => {};
  const id = setTimeout(() => playSfx(name), ms);
  return () => clearTimeout(id);
}

/** Herhaalt een geluid (bijv. voetstapjes) tot de teruggegeven stopfunctie wordt aangeroepen. */
export function startSfxLoop(name: Sound, everyMs: number): () => void {
  if (!name) return () => {};
  playSfx(name);
  const id = setInterval(() => playSfx(name), everyMs);
  return () => clearInterval(id);
}

// --- muziek ---

let wantTrack: TrackId | null = null;
let current: { id: TrackId; gain: GainNode; timer: ReturnType<typeof setInterval> } | null = null;
let musicBus: GainNode | null = null;
let duckCount = 0;

function musicLevel() {
  return duckCount > 0 ? audioSettings.musicDuckedVolume : audioSettings.musicVolume;
}

function bus(c: AudioContext): GainNode | null {
  if (!master) return null;
  if (!musicBus) {
    musicBus = c.createGain();
    musicBus.gain.value = musicLevel();
    musicBus.connect(master);
  }
  return musicBus;
}

function fadeOut(g: GainNode) {
  if (!ctx) return;
  try {
    g.gain.cancelScheduledValues(ctx.currentTime);
    g.gain.setValueAtTime(g.gain.value, ctx.currentTime);
    g.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.8);
    setTimeout(() => g.disconnect(), 1200);
  } catch {
    /* ok */
  }
}

function startTrack(id: TrackId) {
  const c = audio();
  if (!c || c.state !== "running") return;
  const b = bus(c);
  if (!b) return;
  try {
    const track = TRACKS[id];
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.0001, c.currentTime);
    gain.gain.linearRampToValueAtTime(1, c.currentTime + 0.8);
    gain.connect(b);
    let bar = 0;
    let next = c.currentTime + 0.1;
    const fill = () => {
      if (!ctx || current?.gain !== gain) return;
      while (next < ctx.currentTime + 3) {
        track.scheduleBar(ctx, gain, next, bar, tone, noise);
        next += track.barSeconds;
        bar += 1;
      }
    };
    current = { id, gain, timer: setInterval(fill, 500) };
    fill();
  } catch {
    /* muziek is nooit essentieel */
  }
}

function applyMusic() {
  const target = audioSettings.music ? wantTrack : null;
  if (current && current.id === target) return;
  if (current) {
    clearInterval(current.timer);
    fadeOut(current.gain);
    current = null;
  }
  if (target) startTrack(target);
}

/** Kiest de achtergrondmuziek (of null voor stilte); wisselt met een zachte overgang. */
export function setMusic(id: TrackId | null): void {
  wantTrack = id;
  applyMusic();
}

/** Muziek even zachter (tijdens dialogen). Telt mee, dus geneste aanroepen zijn veilig. */
export function duckMusic(on: boolean): void {
  duckCount = Math.max(0, duckCount + (on ? 1 : -1));
  if (musicBus && ctx) {
    try {
      musicBus.gain.cancelScheduledValues(ctx.currentTime);
      musicBus.gain.setValueAtTime(musicBus.gain.value, ctx.currentTime);
      musicBus.gain.linearRampToValueAtTime(musicLevel(), ctx.currentTime + 0.35);
    } catch {
      /* ok */
    }
  }
}

/**
 * Bij de eerste klik of toets: geluid vrijgeven (browsers eisen een gebaar van de speler)
 * en de gekozen muziek starten.
 */
export function unlockAudio(): void {
  const c = audio();
  if (!c) return;
  if (c.state === "running") applyMusic();
  else void c.resume().then(applyMusic, () => {});
}
