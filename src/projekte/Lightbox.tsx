/* Lightbox: ein Bild gross auf schwarzem Grund.
 * - Natives <dialog> mit showModal(): Fokusfalle, Esc und "inert" für den Rest der Seite
 * - Zurück/Weiter per Knopf, Pfeiltasten und Wischen (Touch), Nachbarbilder werden vorgeladen
 * - Kurzer Bildwechsel (Maske in Laufrichtung), ohne Animation bei "weniger Bewegung"
 * - Beim Schliessen geht der Fokus zurück auf das Element, das die Lightbox geöffnet hat
 *
 * Benutzung:
 *   const lb = useLightbox();
 *   <button onClick={(e) => lb.oeffnen(3, e.currentTarget)}>…</button>
 *   <Lightbox bilder={liste} {...lb.props} />
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import Bild, { Belichtung } from '../components/Bild';
import { TLink } from '../components/Uebergang';
import { gsap, wenigerBewegung, scrollSperren } from '../lib/bewegung';
import type { Bild as BildDaten, Projekt } from '../data';
import { zweistellig } from './hilfen';

export type LightboxBild = BildDaten & { projekt?: Projekt };

type Zustand = { index: number; ausloeser: HTMLElement | null } | null;

/** Zustand der Lightbox für eine Seite */
export function useLightbox() {
  const [zustand, setZustand] = useState<Zustand>(null);
  const oeffnen = useCallback((index: number, ausloeser?: HTMLElement | null) => {
    setZustand({ index, ausloeser: ausloeser ?? (document.activeElement as HTMLElement | null) });
  }, []);
  const setIndex = useCallback((index: number) => setZustand((z) => (z ? { ...z, index } : z)), []);
  const schliessen = useCallback(() => setZustand(null), []);
  return {
    oeffnen,
    offen: zustand !== null,
    props: { index: zustand?.index ?? null, ausloeser: zustand?.ausloeser ?? null, onIndex: setIndex, onSchliessen: schliessen },
  };
}

type Props = {
  bilder: LightboxBild[];
  /** null = geschlossen */
  index: number | null;
  ausloeser: HTMLElement | null;
  onIndex: (i: number) => void;
  onSchliessen: () => void;
  /** Projektname mit Link in der Bildunterschrift zeigen (z. B. auf "Alle Bilder") */
  mitProjekt?: boolean;
  /** feste Beschriftung neben dem Zähler, z. B. der Projekttitel */
  titel?: string;
};

export default function Lightbox({ bilder, index, ausloeser, onIndex, onSchliessen, mitProjekt = false, titel }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const flaeche = useRef<HTMLDivElement>(null);
  const buehne = useRef<HTMLDivElement>(null);
  const schliessenKnopf = useRef<HTMLButtonElement>(null);
  const richtung = useRef<1 | -1>(1);
  const schliesst = useRef(false);
  // true, wenn wir den Dialog selbst schliessen (dann ist das close-Ereignis schon erledigt)
  const selbstZu = useRef(false);
  const ausloeserRef = useRef<HTMLElement | null>(null);
  const offen = index !== null && bilder.length > 0;
  const n = bilder.length;
  const i = offen ? Math.min(index, n - 1) : 0;
  const bild = offen ? bilder[i] : null;

  const zu = useCallback(
    (sofort = false) => {
      const d = dialog.current;
      if (!d || schliesst.current) return;
      const fertig = () => {
        schliesst.current = false;
        if (d.open) {
          selbstZu.current = true;
          d.close();
        }
        scrollSperren(false);
        onSchliessen();
        // Fokus zurück, ohne dass die Seite springt
        ausloeserRef.current?.focus({ preventScroll: true });
      };
      if (sofort || wenigerBewegung() || !flaeche.current) return fertig();
      schliesst.current = true;
      gsap.to(flaeche.current, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.5, ease: 'schnitt', onComplete: fertig });
    },
    [onSchliessen],
  );

  const blaettern = useCallback(
    (schritt: 1 | -1) => {
      if (!offen || n < 2) return;
      richtung.current = schritt;
      onIndex((i + schritt + n) % n);
    },
    [offen, n, i, onIndex],
  );

  // Öffnen: showModal, Scrollen sperren, Fläche aufziehen
  useEffect(() => {
    const d = dialog.current;
    if (!d || !offen || d.open) return;
    ausloeserRef.current = ausloeser;
    d.showModal();
    scrollSperren(true);
    schliessenKnopf.current?.focus();
    if (!wenigerBewegung() && flaeche.current) {
      gsap.fromTo(flaeche.current, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.7, ease: 'schnitt' });
      gsap.from(flaeche.current.querySelectorAll('[data-lb-einblenden]'), { autoAlpha: 0, y: 14, duration: 0.6, ease: 'raus', stagger: 0.05, delay: 0.35 });
    }
  }, [offen, ausloeser]);

  // Seite verlassen, während die Lightbox offen ist: Scrollen wieder freigeben
  useEffect(
    () => () => {
      if (dialog.current?.open) scrollSperren(false);
    },
    [],
  );

  // Bildwechsel: neues Bild fährt in Laufrichtung aus einer Maske
  const ersterIndex = useRef<number | null>(null);
  useEffect(() => {
    if (!offen) {
      ersterIndex.current = null;
      return;
    }
    if (ersterIndex.current === null) {
      ersterIndex.current = i;
      return;
    }
    const el = buehne.current?.querySelector<HTMLElement>('[data-lb-aktuell]');
    if (!el || wenigerBewegung()) return;
    const von = richtung.current === 1 ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)';
    gsap.killTweensOf(el);
    gsap.fromTo(el, { clipPath: von, x: richtung.current * 40 }, { clipPath: 'inset(0% 0% 0% 0%)', x: 0, duration: 0.6, ease: 'schnitt' });
  }, [i, offen]);

  // Pfeiltasten (Esc erledigt der Dialog selbst über "cancel")
  const taste = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      blaettern(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      blaettern(-1);
    }
  };

  // Wischen auf Touch: Bild folgt dem Finger, ab 60 px wird geblättert
  const wisch = useRef<{ x: number; y: number; id: number } | null>(null);
  const runter = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse') return;
    wisch.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };
  const ziehen = (e: React.PointerEvent) => {
    const w = wisch.current;
    if (!w || w.id !== e.pointerId) return;
    const el = buehne.current?.querySelector<HTMLElement>('[data-lb-aktuell]');
    if (el && !wenigerBewegung()) gsap.set(el, { x: (e.clientX - w.x) * 0.6 });
  };
  const hoch = (e: React.PointerEvent) => {
    const w = wisch.current;
    if (!w || w.id !== e.pointerId) return;
    wisch.current = null;
    const dx = e.clientX - w.x;
    const dy = e.clientY - w.y;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) blaettern(dx < 0 ? 1 : -1);
    else {
      const el = buehne.current?.querySelector<HTMLElement>('[data-lb-aktuell]');
      if (el) gsap.to(el, { x: 0, duration: 0.4, ease: 'raus' });
    }
  };

  const vorher = offen && n > 1 ? bilder[(i - 1 + n) % n] : null;
  const nachher = offen && n > 1 ? bilder[(i + 1) % n] : null;

  return (
    <dialog
      ref={dialog}
      aria-label="Bildansicht"
      onCancel={(e) => {
        e.preventDefault();
        zu();
      }}
      onClose={() => {
        if (selbstZu.current) {
          selbstZu.current = false;
          return;
        }
        // vom Browser geschlossen (z. B. erzwungenes Esc): Zustand angleichen
        scrollSperren(false);
        onSchliessen();
        ausloeserRef.current?.focus({ preventScroll: true });
      }}
      onKeyDown={taste}
      className="lightbox fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden border-0 bg-transparent p-0 text-weiss backdrop:bg-schwarz/90 cursor-default [&_a]:cursor-pointer! [&_button]:cursor-pointer!"
    >
      {bild && (
        <div ref={flaeche} className="raster-linien flex h-full flex-col bg-schwarz">
          {/* Kopf: Zähler, Fortschritt, Schliessen */}
          <div className="rand flex items-stretch justify-between gap-4 border-b border-linie py-3">
            <div className="flex items-end gap-4">
              <p className="display text-[clamp(2.25rem,4vw,3.5rem)] tabular-nums" aria-hidden="true">
                <span className="text-eis">{zweistellig(i + 1)}</span>
                <span className="text-grau"> / {zweistellig(n)}</span>
              </p>
              {mitProjekt && bild.projekt ? (
                <p data-lb-einblenden="" className="label mb-1 hidden text-grau sm:block">
                  <span className="text-eis">{bild.projekt.nummer}</span> {bild.projekt.titel}
                </p>
              ) : (
                titel && (
                  <p data-lb-einblenden="" className="label mb-1 hidden text-grau sm:block">
                    {titel}
                  </p>
                )
              )}
            </div>
            {/* Tastaturhinweis nur mit Maus/Trackpad */}
            <p data-lb-einblenden="" className="label mb-1 hidden self-end text-grau lg:pointer-fine:block" aria-hidden="true">
              <Taste>←</Taste> <Taste>→</Taste> Blättern <span className="mx-2 text-stahl-hell">/</span> <Taste>Esc</Taste> Schliessen
            </p>
            <button
              ref={schliessenKnopf}
              type="button"
              onClick={() => zu()}
              className="label flex h-11 items-center gap-3 self-center border-2 border-schwarz bg-eis px-4 text-schwarz shadow-[4px_4px_0_var(--color-weiss)] transition-[background-color,box-shadow,transform] duration-200 hover:bg-hell active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0_var(--color-weiss)]"
            >
              <span className="hidden sm:inline">Schliessen</span>
              <span className="sr-only sm:hidden">Schliessen</span>
              <X className="h-5 w-5" aria-hidden="true" strokeWidth={2.25} />
            </button>
          </div>
          {/* Fortschrittsbalken: wo in der Serie wir sind */}
          <div className="relative h-[3px] bg-stahl-hell" aria-hidden="true">
            <div
              className="absolute inset-y-0 left-0 bg-eis transition-[width] duration-500 ease-[var(--ease-schnitt)]"
              style={{ width: `${((i + 1) / n) * 100}%` }}
            />
          </div>

          {/* Bühne mit dem Bild; Nachbarn liegen unsichtbar darunter und laden schon */}
          <div
            ref={buehne}
            className="rand relative min-h-0 flex-1 touch-pan-y py-4 sm:py-6"
            onPointerDown={runter}
            onPointerMove={ziehen}
            onPointerUp={hoch}
            onPointerCancel={hoch}
          >
            <div className="relative grid h-full w-full place-items-center [container-type:size]">
              {[vorher, nachher].map(
                (nb, j) =>
                  nb &&
                  nb.key !== bild.key && (
                    <div key={`vor-${j}-${nb.key}`} className="pointer-events-none invisible absolute inset-0" aria-hidden="true">
                      <Bild bild={nb} sizes="100vw" eager dekorativ className="h-full" verhaeltnis="auto" />
                    </div>
                  ),
              )}
              <figure data-lb-aktuell="" key={bild.key} className="relative m-0 will-change-transform">
                <Bild
                  bild={bild}
                  sizes="100vw"
                  eager
                  className="mx-auto"
                  style={{ width: `min(100cqw, calc(100cqh * ${bild.breite} / ${bild.hoehe}))` }}
                />
              </figure>
            </div>
          </div>

          {/* Fuss: Bildunterschrift, Aufnahmedaten, Zurück/Weiter */}
          <div className="rand flex flex-col gap-4 border-t border-linie py-4 sm:flex-row sm:items-end sm:justify-between sm:gap-10">
            <div data-lb-einblenden="" className="min-w-0 max-w-[68ch]">
              <p className="text-[0.95rem] leading-snug text-weiss sm:text-base" id="lb-unterschrift">
                {bild.alt}
              </p>
              <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-grau">
                <Belichtung bild={bild} />
                {mitProjekt && bild.projekt && (
                  <TLink
                    to={bild.projekt.pfad}
                    onClick={() => zu(true)}
                    className="label inline-flex items-center gap-1 text-eis underline decoration-1 underline-offset-4 hover:decoration-2"
                  >
                    Projekt {bild.projekt.titel}
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </TLink>
                )}
              </p>
            </div>
            {n > 1 && (
              <div className="flex shrink-0 items-center gap-3">
                {/* Hinweis nur auf Touch-Geräten */}
                <span className="label mr-auto hidden text-grau pointer-coarse:inline" aria-hidden="true">
                  Wischen zum Blättern
                </span>
                <Pfeil richtung="zurueck" onClick={() => blaettern(-1)} />
                <Pfeil richtung="weiter" onClick={() => blaettern(1)} />
              </div>
            )}
          </div>

          {/* Ansage für Screenreader beim Blättern */}
          <p className="sr-only" aria-live="polite">
            Bild {i + 1} von {n}: {bild.alt}
          </p>
        </div>
      )}
    </dialog>
  );
}

function Taste({ children }: { children: string }) {
  return <span className="inline-block border border-linie px-1.5 py-0.5 text-weiss">{children}</span>;
}

function Pfeil({ richtung, onClick }: { richtung: 'zurueck' | 'weiter'; onClick: () => void }) {
  const Icon = richtung === 'zurueck' ? ArrowLeft : ArrowRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={richtung === 'zurueck' ? 'Vorheriges Bild' : 'Nächstes Bild'}
      className="group grid h-14 w-14 place-items-center border border-weiss/40 bg-schwarz text-weiss transition-[background-color,color,border-color] duration-200 hover:border-eis hover:bg-eis hover:text-schwarz sm:h-16 sm:w-16"
    >
      <Icon
        className={`h-6 w-6 transition-transform duration-300 ease-[var(--ease-raus)] ${richtung === 'zurueck' ? 'group-hover:-translate-x-1' : 'group-hover:translate-x-1'}`}
        aria-hidden="true"
        strokeWidth={1.75}
      />
    </button>
  );
}
