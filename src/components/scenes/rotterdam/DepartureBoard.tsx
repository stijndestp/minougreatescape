"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { playSfx } from "@/audio/synth";
import { clues, destinations, sounds, texts as t } from "@/content/rotterdam";
import type { DestinationId, TrainDef } from "@/game/rotterdam";
import DialogueBox from "@/components/DialogueBox";
import SinterklaasSprite from "@/components/SinterklaasSprite";

/** Wisselende meldingen onderaan het bord (pure CSS, geen state). */
function Ticker() {
  return (
    <div className="board-ticker" aria-hidden>
      {t.boardMessages.map((m, i) => (
        <span key={m} style={{ animationDelay: `${i * 4}s` }}>
          {m}
        </span>
      ))}
    </div>
  );
}

interface TrainBoardProps {
  trains: readonly TrainDef[];
  selectedId: string | null;
  /** Aan: klikken en instappen werkt. Uit tijdens een reactie. */
  active: boolean;
  /** Trein die net verkeerd gekozen is: de rij schudt rood. */
  wrongId?: string | null;
  onSelect: (id: string) => void;
  onBoard: (id: string) => void;
}

/**
 * Interactief vertrekbord: tijd, perron, type en richting. De tussenstops staan
 * er bewust niet direct op; die zie je pas als je een trein aanklikt.
 */
export function TrainBoard({ trains, selectedId, active, wrongId = null, onSelect, onBoard }: TrainBoardProps) {
  const sel = trains.find((x) => x.id === selectedId) ?? null;
  return (
    <div className="board-panel" role="group" aria-label={t.boardTitle}>
      <div className="board-head">
        <span>{t.boardTitle.toUpperCase()}</span>
        <span className="board-station">{t.stationName}</span>
      </div>
      <div className="board-cols" aria-hidden>
        <span>{t.boardColumns.time}</span>
        <span>{t.boardColumns.platform}</span>
        <span>{t.boardColumns.kind}</span>
        <span>{t.boardColumns.to}</span>
      </div>
      {trains.map((tr) => (
        <button
          key={tr.id}
          className={["board-row", tr.id === selectedId ? "is-selected" : "", tr.id === wrongId ? "is-wrong" : ""].join(" ")}
          aria-pressed={tr.id === selectedId}
          disabled={!active}
          onClick={() => onSelect(tr.id)}
        >
          <span>{tr.time}</span>
          <span className="board-platform">{tr.platform}</span>
          <span>{t.kindLabel[tr.kind]}</span>
          <span>{tr.destination}</span>
        </button>
      ))}
      <div className="board-detail">
        {sel ? (
          <>
            <p className="board-detail-title">
              {`${t.kindLabel[sel.kind]} · ${t.boardColumns.platform} ${sel.platform} → ${sel.destination}`}
            </p>
            <p>
              <b>{t.detailStops}</b> {sel.stops.join(" · ")}
            </p>
            <p>
              <b>{t.detailEnd}</b> {sel.terminus}
            </p>
            <button className="btn btn-primary board-go" disabled={!active} onClick={() => onBoard(sel.id)}>
              {t.boardAction(sel.platform)}
            </button>
          </>
        ) : (
          <p className="board-hint">{t.boardHint}</p>
        )}
      </div>
      <Ticker />
    </div>
  );
}

/** Aantekenboekje met de aanwijzingen van Sinterklaas (alleen wat al verteld is). */
export function ClueNotes({ revealed }: { revealed: number }) {
  return (
    <div className="notes-panel">
      <div className="notes-head">
        <SinterklaasSprite size={64} />
        <p>{t.notesTitle}</p>
      </div>
      <ol>
        {clues.map((c, i) => (
          <li key={c.id} className={i < revealed ? "note-on" : "note-off"}>
            {i < revealed ? c.note : "…"}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Duur van één wissel (ms); zolang die loopt telt geen enkele klik. */
const SWAP_MS = 420;

/**
 * Tweede bord: Leiden of Delft? Sinterklaas zit Minou dwars: wie Delft probeert te
 * kiezen (muis erop, of Enter/spatie/klik), ziet Delft en Leiden razendsnel van plek
 * wisselen, elke keer opnieuw: Delft is nooit te kiezen, Leiden altijd. Na
 * `sounds.teaseAfterSwaps` wissels maakt Sinterklaas één keer een opmerking; het
 * wisselen gaat daarna gewoon door. Elke knop draagt zijn eigen
 * label (letter, naam, ondertitel) én actie mee, dus positie, tekst en klik lopen
 * nooit uit elkaar.
 */
export function DestinationBoard({ onPick }: { onPick: (id: DestinationId) => void }) {
  const [order, setOrder] = useState<DestinationId[]>(() => destinations.map((d) => d.id));
  const [swaps, setSwaps] = useState(0);
  const [remark, setRemark] = useState<"none" | "open" | "done">("none");
  const rows = useRef(new Map<DestinationId, HTMLButtonElement>());
  const before = useRef<{ tops: Map<DestinationId, number>; refocus: boolean } | null>(null);
  const busy = useRef(false);
  const picked = useRef(false);
  const teaseAt = sounds.teaseAfterSwaps;

  /** Eén wissel per poging; tijdens een wissel telt niets (geen dubbele klik, geen hoverlus). */
  function swap() {
    if (busy.current) return;
    const delft = rows.current.get("delft");
    before.current = {
      tops: new Map([...rows.current].map(([id, el]) => [id, el.getBoundingClientRect().top])),
      refocus: !!delft && document.activeElement === delft,
    };
    busy.current = true;
    setTimeout(() => (busy.current = false), SWAP_MS);
    setOrder((o) => [...o].reverse());
    setSwaps(swaps + 1);
    playSfx(sounds.destinationSwap);
  }

  // FLIP: na het wisselen schieten de knoppen speels van hun oude naar hun nieuwe plek.
  // Delft ontsnapt met een zwiep naar rechts, Leiden schuift links langs.
  useLayoutEffect(() => {
    const prev = before.current;
    if (!prev) return;
    before.current = null;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    for (const [id, el] of rows.current) {
      const dy = (prev.tops.get(id) ?? 0) - el.getBoundingClientRect().top;
      if (!dy || reduce || !el.animate) continue;
      const dir = id === "delft" ? 1 : -1;
      const dx = el.offsetWidth * 0.07 * dir;
      el.animate(
        [
          { transform: `translateY(${dy}px)` },
          { transform: `translate(${dx}px, ${dy / 2}px) rotate(${-3 * dir}deg) scale(${id === "delft" ? 1.06 : 0.96})`, offset: 0.5 },
          { transform: "none" },
        ],
        { duration: SWAP_MS, easing: "cubic-bezier(.3, .9, .35, 1.15)" },
      );
    }
    if (prev.refocus) rows.current.get("delft")?.focus({ preventScroll: true });
  }, [order]);

  // Na de tweede wissel (zodra die animatie klaar is) neemt Sinterklaas één keer het woord.
  useEffect(() => {
    if (swaps < teaseAt) return;
    const id = setTimeout(() => setRemark((r) => (r === "none" ? "open" : r)), SWAP_MS);
    return () => clearTimeout(id);
  }, [swaps, teaseAt]);

  function choose(id: DestinationId) {
    // Delft kiezen kan nooit: elke poging (klik, Enter, spatie) laat de knoppen weer wisselen.
    if (id === "delft") return swap();
    // Leiden: niet tijdens een wissel (dan schoof hij net onder de muis) en niet zolang
    // Sinterklaas praat (dialogen zijn niet over te slaan).
    if (picked.current || remark === "open" || busy.current) return;
    picked.current = true;
    onPick(id);
  }

  return (
    <>
      <div className="board-panel board-dest" role="group" aria-label={t.choiceTitle}>
        <div className="board-head">
          <span>{t.choiceTitle.toUpperCase()}</span>
          <span className="board-station">{t.choiceHint}</span>
        </div>
        {order.map((id) => {
          const d = destinations.find((x) => x.id === id)!;
          return (
            <button
              key={d.id}
              ref={(el) => {
                if (el) rows.current.set(d.id, el);
                else rows.current.delete(d.id);
              }}
              className="board-row board-dest-row"
              onPointerEnter={(e) => {
                if (d.id === "delft" && e.pointerType === "mouse") swap();
              }}
              onClick={() => choose(d.id)}
            >
              <span className="board-platform">{d.letter}</span>
              <span className="board-dest-name">{d.name}</span>
              <span className="board-dest-sub">{d.subtitle}</span>
            </button>
          );
        })}
        <Ticker />
      </div>
      {remark === "open" && (
        <DialogueBox
          key="choice-tease"
          compact
          lines={[t.choiceTease]}
          onComplete={() => {
            setRemark("done");
            // Toetsenbord: focus terug op het bord, zodat je meteen verder kunt kiezen.
            setTimeout(() => rows.current.get("delft")?.focus({ preventScroll: true }), 0);
          }}
        />
      )}
    </>
  );
}
