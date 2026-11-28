/**
 * CONTENT — geluid in de hele game.
 *
 * Elk geluid is een naam uit de geluidsbibliotheek (src/audio/synth.ts, `SFX_NAMES`),
 * of `null` om het op die plek uit te zetten. Geluiden per locatie staan bij `sounds`
 * in het contentbestand van die locatie (tilburg.ts, oosterhout.ts, …).
 * De melodieën zelf staan in src/audio/music.ts.
 */
import type { Sound } from "@/audio/synth";

export const audioSettings = {
  /** Achtergrondmuziek aan/uit (de speler kan altijd alles dempen met de knop). */
  music: true,
  /** Totaalvolume (0–1). */
  masterVolume: 0.5,
  /** Volume van de muziek ten opzichte van de effecten (0–1). */
  musicVolume: 0.55,
  /** Muziekvolume tijdens dialogen. */
  musicDuckedVolume: 0.22,
};

/** Algemene geluiden van de interface. */
export const uiSounds = {
  /** Elke knop (behalve "Verder" in dialogen). */
  click: "click" as Sound,
  /** "Verder" in een dialoog. */
  dialogueNext: "blip" as Sound,
};

/** Inlogscherm en startmenu. */
export const menuSounds = {
  wrongPassword: "wrong" as Sound,
  rightPassword: "magic" as Sound,
  startGame: "magic" as Sound,
};

/** De landkaart. */
export const mapSounds = {
  /** Klik op een stad die nog op slot zit. */
  locked: "lock" as Sound,
  /** Camera zoomt in op Minou of een stad. */
  zoom: "whoosh" as Sound,
  /** Voetstapjes terwijl Minou loopt, elke `stepMs` milliseconden. */
  step: "step" as Sound,
  stepMs: 300,
  /** Minou komt aan in de volgende stad. */
  arrive: "arrive" as Sound,
  /** Een nieuwe stad gaat open. */
  unlock: "magic" as Sound,
  /** Leiden wordt doorgestreept. */
  leidenCross: "stamp" as Sound,
};

export const audioTexts = {
  muteOn: "Geluid aan",
  muteOff: "Geluid uit",
};
