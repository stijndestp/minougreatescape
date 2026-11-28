"use client";

import { useSyncExternalStore } from "react";
import { isMuted, setMuted, subscribeMuted } from "@/audio/synth";
import { audioTexts } from "@/content/audio";

/** Knop om het geluid te dempen (de instelling wordt bewaard). */
export default function MuteButton() {
  const muted = useSyncExternalStore(subscribeMuted, isMuted, () => false);
  return (
    <button
      className="mute-btn"
      data-nosfx
      onClick={() => setMuted(!muted)}
      aria-pressed={muted}
      aria-label={muted ? audioTexts.muteOff : audioTexts.muteOn}
      title={muted ? audioTexts.muteOff : audioTexts.muteOn}
    >
      {muted ? "🔇" : "🔊"}
    </button>
  );
}
