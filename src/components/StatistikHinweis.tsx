/* Cookie-Hinweis für die Besucherstatistik: erscheint beim ersten Besuch nach der Ladeanimation.
 * Sichtbar sind nur ein kurzer Text, "Cookies akzeptieren", "Cookies verwalten" und die Links zu
 * Datenschutz und Impressum. "Cookies verwalten" klappt die Auswahl zum Ankreuzen auf: "Notwendig"
 * ist ausgegraut und immer angekreuzt, "Statistik (GoatCounter)" ist zuerst leer. Ohne Antwort wird
 * nicht gezählt. GoatCounter selbst setzt keine Cookies, "Cookies" ist nur der bekannte Name für
 * so einen Hinweis. Über die Fusszeile und die Datenschutzerklärung öffnet er sich wieder
 * (EinstellungenKnopf), dann gleich mit aufgeklappter Auswahl.
 * Nicht im vorgerenderten HTML: ob schon gewählt wurde, weiss erst der Browser. */

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { TLink } from './Uebergang';
import { gsap, wennGeladen, wenigerBewegung } from '../lib/bewegung';
import { EINSTELLUNGEN_OEFFNEN, einstellungenOeffnen, statistikAktiv, wahlLesen, wahlSpeichern, type Wahl } from '../lib/statistik';

const GOATCOUNTER_DATENSCHUTZ = 'https://www.goatcounter.com/privacy';
const GOATCOUNTER_QUELLCODE = 'https://github.com/arp242/goatcounter';

/** Höhe der Knöpfe im Hinweis: auf dem Handy etwas flacher, weil sie dort untereinander stehen */
const KNOPFHOEHE = 'py-[0.85rem] sm:py-[1.05rem]';

/** Gleiche Schrift und Höhe wie .knopf, aber nur mit Rahmen */
const RAHMENKNOPF = `inline-flex items-center justify-center gap-2 border-2 border-weiss px-3 ${KNOPFHOEHE} font-mono text-[0.75rem] font-medium tracking-[0.06em] whitespace-nowrap uppercase transition-colors duration-200 hover:bg-weiss hover:text-schwarz`;

export default function StatistikHinweis() {
  const [offen, setOffen] = useState(false);
  const [verwalten, setVerwalten] = useState(false);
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

  // Wieder öffnen (Fusszeile, Datenschutzerklärung): gleich mit der Auswahl und der bisherigen Wahl
  useEffect(() => {
    const oeffnen = () => {
      const aktiv = document.activeElement;
      zurueck.current = aktiv instanceof HTMLElement && aktiv !== document.body ? aktiv : null;
      setStatistik(wahlLesen() === 'ja');
      setVerwalten(true);
      // Schon offen: Fokus gleich hinein, sonst nach dem Auftritt (Effekt unten)
      if (box.current) box.current.focus({ preventScroll: true });
      else fokusHinein.current = true;
      setOffen(true);
    };
    window.addEventListener(EINSTELLUNGEN_OEFFNEN, oeffnen);
    return () => window.removeEventListener(EINSTELLUNGEN_OEFFNEN, oeffnen);
  }, []);

  // Auftritt von unten (nur mit opacity: autoAlpha würde das Element kurz unsichtbar und damit unfokussierbar machen)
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

  // Auswahl aufklappen; wenn der Hinweis dafür zu hoch wird (Handy), nach unten rollen
  const umschalten = () => {
    const auf = !verwalten;
    setVerwalten(auf);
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
      setVerwalten(false);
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
      className="fixed inset-x-3 bottom-3 z-50 max-h-[calc(100svh-5.5rem)] overflow-y-auto overscroll-contain border-2 border-weiss bg-schwarz p-4 text-weiss shadow-[6px_6px_0_var(--color-eis)] outline-none sm:inset-x-auto sm:right-[var(--spacing-rand)] sm:bottom-[var(--spacing-rand)] sm:w-[28rem] sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
        <h2 id={`${id}-titel`} className="label flex items-center gap-2 text-eis">
          <span className="h-2 w-2 bg-eis" aria-hidden="true" />
          Cookies
        </h2>
        <p className="label flex gap-x-4 text-grau">
          <TLink to="/datenschutz/" className="unterstrichen hover:text-weiss">
            Datenschutz
          </TLink>
          <TLink to="/impressum/" className="unterstrichen hover:text-weiss">
            Impressum
          </TLink>
        </p>
      </div>
      <p id={`${id}-text`} className="mt-2.5 text-[0.94rem] leading-snug text-weiss/85">
        Mit GoatCounter zähle ich, welche Seiten besucht werden, ohne IP-Adressen zu speichern. Ablehnen kannst du unter «Cookies verwalten», ändern jederzeit in
        der Fusszeile.
      </p>

      {/* Nebeneinander, wenn beide Platz haben, sonst untereinander und gleich breit */}
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" onClick={() => waehlen('ja')} className={`knopf min-w-max flex-1 justify-center px-3 ${KNOPFHOEHE} text-[0.75rem] whitespace-nowrap`}>
          Cookies akzeptieren
        </button>
        <button type="button" aria-expanded={verwalten} aria-controls={`${id}-auswahl`} onClick={umschalten} className={`${RAHMENKNOPF} min-w-max flex-1`}>
          Cookies verwalten
          <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${verwalten ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      </div>

      <div
        id={`${id}-auswahl`}
        inert={!verwalten}
        className={`grid transition-[grid-template-rows] duration-300 ease-[var(--ease-raus)] motion-reduce:transition-none ${verwalten ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
      >
        {/* Seitlich und unten etwas Luft, damit der Fokusrahmen nicht abgeschnitten wird */}
        <div className="-mx-2 overflow-hidden">
          <div className="px-2 pb-2">
            <ul className="mt-4 border-y border-linie">
              <Auswahl id={`${id}-notwendig`} titel="Notwendig" an gesperrt>
                Speichert nur deine Auswahl in diesem Browser, damit dieser Hinweis nicht bei jedem Besuch kommt. Immer aktiv.
              </Auswahl>
              <Auswahl id={`${id}-statistik`} titel="Statistik (GoatCounter)" an={statistik} onAendern={setStatistik}>
                <p>
                  Zählt, welche Seiten besucht werden. Gesendet werden die Seite, ihr Titel, die vorherige Seite und die Bildschirmbreite. IP-Adresse und
                  Browser-Angaben kommen wie bei jedem Aufruf mit.
                </p>
                <p className="mt-2">
                  GoatCounter setzt keine Cookies und speichert keine IP-Adressen, nur zusammengefasste Zahlen auf Servern in Finnland und Deutschland. Die Software
                  ist Open Source.
                </p>
                <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                  <a href={GOATCOUNTER_QUELLCODE} target="_blank" rel="noreferrer" className="unterstrichen hover:text-weiss">
                    Quellcode ansehen ↗
                  </a>
                  <a href={GOATCOUNTER_DATENSCHUTZ} target="_blank" rel="noreferrer" className="unterstrichen hover:text-weiss">
                    Was GoatCounter speichert ↗
                  </a>
                </p>
              </Auswahl>
            </ul>
            <button type="button" onClick={() => waehlen(statistik ? 'ja' : 'nein')} className={`${RAHMENKNOPF} mt-4 w-full`}>
              Auswahl speichern
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Eine Zeile zum Ankreuzen; "gesperrt" ist ausgegraut und immer angekreuzt */
function Auswahl({
  id,
  titel,
  an,
  gesperrt,
  onAendern,
  children,
}: {
  id: string;
  titel: string;
  an: boolean;
  gesperrt?: boolean;
  onAendern?: (an: boolean) => void;
  children: ReactNode;
}) {
  return (
    <li className={`flex items-start gap-3.5 border-b border-linie py-4 last:border-b-0 ${gesperrt ? 'opacity-55' : ''}`}>
      <span className="relative mt-px grid h-5 w-5 shrink-0 place-items-center">
        <input
          id={`${id}-feld`}
          type="checkbox"
          checked={an}
          disabled={gesperrt}
          onChange={(e) => onAendern?.(e.target.checked)}
          aria-describedby={`${id}-text`}
          className="peer absolute inset-0 m-0 cursor-pointer appearance-none border-2 border-grau transition-colors duration-200 checked:border-eis checked:bg-eis hover:border-weiss checked:hover:border-eis disabled:cursor-not-allowed"
        />
        <Check className="pointer-events-none relative h-3.5 w-3.5 text-schwarz opacity-0 peer-checked:opacity-100" strokeWidth={3.5} aria-hidden="true" />
      </span>
      <div>
        <label htmlFor={`${id}-feld`} className={`font-bold ${gesperrt ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
          {titel}
        </label>
        <div id={`${id}-text`} className="mt-1 text-[0.9rem] leading-snug text-grau">
          {children}
        </div>
      </div>
    </li>
  );
}

/** Öffnet den Hinweis mit der Auswahl wieder (Fusszeile, Datenschutzerklärung) */
export function EinstellungenKnopf({ children, className = '' }: { children: ReactNode; className?: string }) {
  if (!statistikAktiv) return null;
  return (
    <button type="button" onClick={einstellungenOeffnen} className={className}>
      {children}
    </button>
  );
}
