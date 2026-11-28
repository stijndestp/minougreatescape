"use client";

import { useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { MinouPortrait } from "./MinouHero";
import GameStage from "./GameStage";
import SinterklaasNight from "./gate/SinterklaasNight";
import { playSfx } from "@/audio/synth";
import { menuSounds } from "@/content/audio";
import { gateTexts, PASSWORD_HASH } from "@/content/gate";
import { checkPassword } from "@/game/gate";

/** Per browsertabblad onthouden (sessionStorage), los van de spelopslag in localStorage. */
const GATE_KEY = "minou-great-escape:gate";
const listeners = new Set<() => void>();

function readUnlocked(): boolean {
  try {
    return window.sessionStorage.getItem(GATE_KEY) === "open";
  } catch {
    return false;
  }
}

function markUnlocked() {
  try {
    window.sessionStorage.setItem(GATE_KEY, "open");
  } catch {
    /* geen opslag: poort blijft open tot de pagina herlaadt */
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

/**
 * Sinterklaasavond-poort: pas na het juiste woord verschijnt het startmenu.
 */
export default function PasswordGate({ children }: { children: ReactNode }) {
  const stored = useSyncExternalStore(subscribe, readUnlocked, () => null);
  const [value, setValue] = useState("");
  const [tries, setTries] = useState(0);
  const [status, setStatus] = useState<"idle" | "wrong" | "open">("idle");
  const [forceOpen, setForceOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  if (stored === true || forceOpen) return <>{children}</>;
  if (stored === null) return <GameStage>{null}</GameStage>;

  function submit(e: FormEvent) {
    e.preventDefault();
    if (status === "open") return;
    if (checkPassword(value, PASSWORD_HASH)) {
      setStatus("open");
      playSfx(menuSounds.rightPassword);
      const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      window.setTimeout(() => {
        setForceOpen(true);
        markUnlocked();
      }, reduce ? 300 : 1400);
    } else {
      setTries((t) => t + 1);
      setStatus("wrong");
      playSfx(menuSounds.wrongPassword);
      setValue("");
      inputRef.current?.focus();
    }
  }

  const mood = status === "open" ? "love" : status === "wrong" ? "surprised" : "happy";
  const message =
    status === "open"
      ? gateTexts.success
      : status === "wrong"
        ? gateTexts.wrong[(tries - 1) % gateTexts.wrong.length]
        : null;

  return (
    <GameStage>
      <div className={`gate-screen${status === "open" ? " gate-opening" : ""}`}>
        <SinterklaasNight />

        <form className="gate-card" onSubmit={submit}>
          <span className="gate-seal" aria-hidden>S</span>
          <div className="gate-portrait">
            <MinouPortrait mood={mood} />
          </div>
          <p className="gate-kicker">{gateTexts.kicker}</p>
          <h1 className="gate-title">{gateTexts.title}</h1>
          <p className="gate-intro">{gateTexts.intro}</p>

          <label className="gate-label" htmlFor="gate-input">
            {gateTexts.label}
          </label>
          <div className="gate-row">
            <input
              ref={inputRef}
              id="gate-input"
              key={tries}
              className={`gate-input${status === "wrong" ? " gate-shake" : ""}`}
              type="password"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              autoFocus
              placeholder={gateTexts.placeholder}
              value={value}
              disabled={status === "open"}
              onChange={(e) => {
                setValue(e.target.value);
                if (status === "wrong") setStatus("idle");
              }}
            />
            <button className="btn btn-primary gate-btn" type="submit" data-nosfx disabled={status === "open" || !value.trim()}>
              {gateTexts.submit}
            </button>
          </div>
          <p className={`gate-msg${status === "open" ? " gate-msg-ok" : ""}`} role="status" aria-live="polite">
            {message ?? " "}
          </p>
        </form>
      </div>
    </GameStage>
  );
}
