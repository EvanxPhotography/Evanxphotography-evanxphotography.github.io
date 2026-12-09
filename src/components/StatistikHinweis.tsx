/* Hinweis zur Besucherstatistik: fragt beim ersten Besuch nach der Ladeanimation, ob gezählt
 * werden darf. "Alle akzeptieren" und "Nur notwendige" sind gleich gross, "Einstellungen"
 * klappt die einzelnen Schalter auf. Ohne Antwort wird nicht gezählt.
 * Über die Fusszeile und die Datenschutzerklärung öffnet er sich wieder (EinstellungenKnopf).
 * Nicht im vorgerenderten HTML: ob schon gewählt wurde, weiss erst der Browser. */

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { TLink } from './Uebergang';
import { gsap, wennGeladen, wenigerBewegung } from '../lib/bewegung';
import { EINSTELLUNGEN_OEFFNEN, einstellungenOeffnen, statistikAktiv, wahlLesen, wahlSpeichern, type Wahl } from '../lib/statistik';

const GOATCOUNTER_DATENSCHUTZ = 'https://www.goatcounter.com/privacy';
const GOATCOUNTER_QUELLCODE = 'https://github.com/arp242/goatcounter';

/** Zweiter Knopf, gleich gross wie .knopf, aber nur mit Rahmen */
const RAHMENKNOPF =
  'inline-flex items-center justify-center border-2 border-weiss px-3 py-[1.05rem] font-mono text-[0.75rem] font-medium tracking-[0.06em] whitespace-nowrap uppercase transition-colors duration-200 hover:bg-weiss hover:text-schwarz';

export default function StatistikHinweis() {
  const [offen, setOffen] = useState(false);
  const [details, setDetails] = useState(false);
  const [statistik, setStatistik] = useState(false);
  const box = useRef<HTMLElement>(null);
  /** Wurde der Hinweis per Knopf geöffnet: Fokus hinein und danach zurück */
  const zurueck = useRef<HTMLElement | null>(null);
  const fokusHinein = useRef(false);
  const id = useId();

  // Beim ersten Besuch: erst zeigen, wenn die Ladeanimation weg ist
  useEffect(() => {
    if (!statistikAktiv || wahlLesen()) return;
    return wennGeladen(() => setOffen(true));
  }, []);

  // Wieder öffnen, gleich mit den Einstellungen und der bisherigen Wahl
  useEffect(() => {
    const oeffnen = () => {
      const aktiv = document.activeElement;
      zurueck.current = aktiv instanceof HTMLElement && aktiv !== document.body ? aktiv : null;
      setStatistik(wahlLesen() === 'ja');
      setDetails(true);
      // Schon offen: Fokus gleich hinein, sonst nach dem Auftritt (Effekt unten)
      if (box.current) box.current.focus({ preventScroll: true });
      else fokusHinein.current = true;
      setOffen(true);
    };
    window.addEventListener(EINSTELLUNGEN_OEFFNEN, oeffnen);
    return () => window.removeEventListener(EINSTELLUNGEN_OEFFNEN, oeffnen);
  }, []);

  // Auftritt von unten
  useEffect(() => {
    const el = box.current;
    if (!offen || !el) return;
    if (!wenigerBewegung()) gsap.fromTo(el, { yPercent: 25, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, ease: 'raus' });
    if (fokusHinein.current) {
      fokusHinein.current = false;
      el.focus({ preventScroll: true });
    }
  }, [offen]);

  // Solange der Hinweis offen ist, bekommt die Seite unten Platz in seiner Höhe:
  // so lässt sich alles darüber scrollen (z. B. Impressum und Datenschutz in der Fusszeile)
  useEffect(() => {
    const el = box.current;
    if (!offen || !el) return;
    const setzen = () => {
      document.body.style.paddingBottom = `${el.offsetHeight + 24}px`;
    };
    setzen();
    const beobachter = new ResizeObserver(setzen);
    beobachter.observe(el);
    return () => {
      beobachter.disconnect();
      document.body.style.paddingBottom = '';
    };
  }, [offen]);

  // Einstellungen aufklappen; wenn der Hinweis dafür zu hoch wird (Handy), zu den Schaltern rollen
  const umschalten = () => {
    const auf = !details;
    setDetails(auf);
    const el = box.current;
    if (auf && el) setTimeout(() => el.scrollTo({ top: el.scrollHeight, behavior: wenigerBewegung() ? 'auto' : 'smooth' }), 320);
  };

  const waehlen = (w: Wahl) => {
    wahlSpeichern(w);
    const el = box.current;
    // Fokus nicht im Nichts lassen: zurück zum Knopf, der den Hinweis geöffnet hat, sonst zum Inhalt
    if (el?.contains(document.activeElement)) {
      const ziel = zurueck.current && document.contains(zurueck.current) ? zurueck.current : document.getElementById('inhalt');
      ziel?.focus({ preventScroll: true });
    }
    zurueck.current = null;
    const fertig = () => {
      setOffen(false);
      setDetails(false);
    };
    if (el && !wenigerBewegung()) {
      el.style.pointerEvents = 'none';
      gsap.to(el, { yPercent: 25, opacity: 0, duration: 0.35, ease: 'power2.in', onComplete: fertig });
    } else fertig();
  };

  if (!offen) return null;

  return (
    <section
      ref={box}
      role="dialog"
      aria-modal="false"
      aria-labelledby={`${id}-titel`}
      aria-describedby={`${id}-text`}
      tabIndex={-1}
      data-lenis-prevent=""
      className="fixed inset-x-3 bottom-3 z-50 max-h-[calc(100svh-5.5rem)] overflow-y-auto overscroll-contain border-2 border-weiss bg-schwarz p-4 text-weiss shadow-[6px_6px_0_var(--color-eis)] outline-none sm:inset-x-auto sm:right-[var(--spacing-rand)] sm:bottom-[var(--spacing-rand)] sm:w-[27rem] sm:p-6"
    >
      <p className="label flex items-center gap-2 text-eis">
        <span className="h-2 w-2 bg-eis" aria-hidden="true" />
        Statistik · ohne Cookies
      </p>
      <h2 id={`${id}-titel`} className="mt-3 text-[1.65rem] leading-none font-extrabold uppercase [font-stretch:78%]">
        Darf ich mitzählen?
      </h2>
      <p id={`${id}-text`} className="mt-3 text-[0.98rem] leading-normal text-weiss/85">
        Ich möchte sehen, wie oft meine Seiten angeschaut werden. Dafür nutze ich GoatCounter: Open Source, keine Cookies, keine gespeicherten IP-Adressen.
      </p>
      <p className="label mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-grau">
        <a href={GOATCOUNTER_DATENSCHUTZ} target="_blank" rel="noreferrer" className="unterstrichen hover:text-weiss">
          Was GoatCounter speichert ↗
        </a>
        <TLink to="/datenschutz/" className="unterstrichen hover:text-weiss">
          Datenschutz
        </TLink>
        <TLink to="/impressum/" className="unterstrichen hover:text-weiss">
          Impressum
        </TLink>
      </p>

      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" onClick={() => waehlen('ja')} className="knopf flex-1 basis-[9.25rem] justify-center px-3 text-[0.75rem] whitespace-nowrap">
          Alle akzeptieren
        </button>
        <button type="button" onClick={() => waehlen('nein')} className={`${RAHMENKNOPF} flex-1 basis-[9.25rem]`}>
          Nur notwendige
        </button>
      </div>

      <button
        type="button"
        aria-expanded={details}
        aria-controls={`${id}-einstellungen`}
        onClick={umschalten}
        className="label mt-4 flex items-center gap-2 text-grau transition-colors hover:text-weiss"
      >
        Einstellungen
        <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${details ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>

      <div
        id={`${id}-einstellungen`}
        inert={!details}
        className={`grid transition-[grid-template-rows] duration-300 ease-[var(--ease-raus)] motion-reduce:transition-none ${details ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
      >
        <div className="overflow-hidden">
          <ul className="mt-4 border-y border-linie">
            <Zeile
              titel="Notwendig"
              text="Speichert nur deine Auswahl hier, damit die Frage nicht bei jedem Besuch kommt. Immer aktiv."
              an
              gesperrt
              id={`${id}-notwendig`}
            />
            <Zeile
              titel="Statistik (GoatCounter)"
              text={
                <>
                  Zählt Seitenaufrufe ohne Cookies, IP-Adressen werden nicht gespeichert.{' '}
                  <a href={GOATCOUNTER_QUELLCODE} target="_blank" rel="noreferrer" className="unterstrichen hover:text-weiss">
                    Quellcode ansehen ↗
                  </a>
                </>
              }
              an={statistik}
              onAendern={setStatistik}
              id={`${id}-statistik`}
            />
          </ul>
          <button type="button" onClick={() => waehlen(statistik ? 'ja' : 'nein')} className={`${RAHMENKNOPF} mt-4 w-full`}>
            Auswahl speichern
          </button>
        </div>
      </div>
    </section>
  );
}

/** Eine Zeile in den Einstellungen mit Schalter; "gesperrt" ist ausgegraut und immer an */
function Zeile({ titel, text, an, gesperrt, onAendern, id }: { titel: string; text: ReactNode; an: boolean; gesperrt?: boolean; onAendern?: (an: boolean) => void; id: string }) {
  return (
    <li className={`flex items-start justify-between gap-5 border-b border-linie py-4 last:border-b-0 ${gesperrt ? 'opacity-55' : ''}`}>
      <div>
        <p id={`${id}-titel`} className="font-bold">
          {titel}
        </p>
        <p id={`${id}-text`} className="mt-1 text-[0.9rem] leading-snug text-grau">
          {text}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={an}
        aria-labelledby={`${id}-titel`}
        aria-describedby={`${id}-text`}
        disabled={gesperrt}
        onClick={() => onAendern?.(!an)}
        className={`relative mt-0.5 h-7 w-12 shrink-0 border-2 transition-colors duration-200 disabled:cursor-not-allowed ${an ? 'border-eis bg-eis' : 'border-grau'}`}
      >
        <span
          className={`absolute top-[3px] left-[3px] h-[18px] w-[18px] transition-transform duration-200 ease-[var(--ease-raus)] ${an ? 'translate-x-5 bg-schwarz' : 'bg-grau'}`}
          aria-hidden="true"
        />
      </button>
    </li>
  );
}

/** Öffnet den Hinweis mit den Einstellungen wieder (Fusszeile, Datenschutzerklärung) */
export function EinstellungenKnopf({ children, className = '' }: { children: ReactNode; className?: string }) {
  if (!statistikAktiv) return null;
  return (
    <button type="button" onClick={einstellungenOeffnen} className={className}>
      {children}
    </button>
  );
}
