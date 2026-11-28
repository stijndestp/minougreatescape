"use client";

import { useEffect } from "react";
import { playSfx, setMusic, unlockAudio } from "@/audio/synth";
import { uiSounds } from "@/content/audio";

/**
 * Geluid voor de hele game: start het Sinterklaas-deuntje bij de eerste klik of toets
 * (eerder mag een browser geen geluid maken) en geeft elke knop een zacht tikje.
 * Knoppen met `data-nosfx` hebben een eigen geluid.
 */
export default function GameAudio() {
  useEffect(() => {
    setMusic("theme");
    const unlock = () => unlockAudio();
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.("button, a.btn");
      if (!el || el.hasAttribute("data-nosfx") || (el as HTMLButtonElement).disabled) return;
      playSfx(uiSounds.click);
    };
    window.addEventListener("pointerdown", unlock, true);
    window.addEventListener("keydown", unlock, true);
    window.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("pointerdown", unlock, true);
      window.removeEventListener("keydown", unlock, true);
      window.removeEventListener("click", onClick, true);
    };
  }, []);
  return null;
}
