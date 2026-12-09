/* Gerüst für Rechtstexte (Impressum, Datenschutz):
 * grosser Titel, links ein Inhaltsverzeichnis, das beim Lesen mitläuft und den
 * aktuellen Abschnitt markiert, rechts die nummerierten Abschnitte. */

import { useRef, useState, type MouseEvent, type ReactNode } from 'react';
import Titel, { Kennung, type TitelZeile } from './Titel';
import { ScrollTrigger, useGSAP, scrollenZu } from '../lib/bewegung';
import './inhalt.css';

export type Abschnitt = { id: string; titel: string; inhalt: ReactNode };

type Props = {
  /** Klartext des Titels (h1) */
  titel: string;
  /** Gestaltete Zeilen des Titels */
  zeilen: TitelZeile[];
  /** z. B. "Dezember 2026" */
  stand?: string;
  einleitung?: ReactNode;
  abschnitte: Abschnitt[];
};

const nr = (i: number) => String(i + 1).padStart(2, '0');

export default function Rechtstext({ titel, zeilen, stand, einleitung, abschnitte }: Props) {
  const huelle = useRef<HTMLDivElement>(null);
  const [aktiv, setAktiv] = useState(abschnitte[0]?.id);

  // Aktuellen Abschnitt im Inhaltsverzeichnis markieren
  useGSAP(
    () => {
      const ausloeser = abschnitte.map((a) =>
        ScrollTrigger.create({
          trigger: `#${a.id}`,
          start: 'top 45%',
          end: 'bottom 45%',
          onToggle: (self) => self.isActive && setAktiv(a.id),
        }),
      );
      return () => ausloeser.forEach((t) => t.kill());
    },
    { scope: huelle },
  );

  // Sprung zum Abschnitt: weich scrollen (auch mit Lenis), Fokus mitnehmen, Adresse anpassen
  const springe = (id: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    const ziel = document.getElementById(id);
    if (!ziel || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    scrollenZu(ziel, -112);
    ziel.focus({ preventScroll: true });
    history.replaceState(history.state, '', `#${id}`);
  };

  return (
    <article ref={huelle} className="rechtstext relative">
      <header className="relative overflow-hidden pt-32 pb-16 sm:pt-40 sm:pb-24">
        <div className="raster-linien absolute inset-0" aria-hidden="true" />
        <div className="rand relative">
          <Kennung nummer="§" titel="Rechtliches">
            {stand && <>Stand {stand}</>}
          </Kennung>
          <Titel text={titel} zeilen={zeilen} className="mt-10 text-[length:var(--text-giga)] sm:mt-14" />
          {einleitung && <div className="mt-10 max-w-[44ch] text-[length:var(--text-lead)] leading-snug [font-stretch:95%]">{einleitung}</div>}
        </div>
      </header>

      <div className="rand grid grid-cols-12 gap-x-4 border-t-2 border-weiss pb-28 sm:pb-36">
        {/* Inhaltsverzeichnis */}
        <nav aria-labelledby="inhaltsverzeichnis" className="col-span-12 pt-8 lg:sticky lg:top-24 lg:col-span-3 lg:self-start lg:pt-10">
          <h2 id="inhaltsverzeichnis" className="label text-grau">
            Inhalt · {abschnitte.length} Abschnitte
          </h2>
          <ol className="mt-4 border-t border-linie">
            {abschnitte.map((a, i) => (
              <li key={a.id} className="border-b border-linie">
                <a
                  href={`#${a.id}`}
                  onClick={springe(a.id)}
                  aria-current={aktiv === a.id ? 'location' : undefined}
                  className={`group flex items-baseline gap-3 py-2.5 text-[0.95rem] leading-snug transition-colors duration-200 hover:text-eis ${aktiv === a.id ? 'text-eis' : 'text-weiss'}`}
                >
                  <span className={`label w-6 shrink-0 ${aktiv === a.id ? 'text-eis' : 'text-grau'}`}>{nr(i)}</span>
                  <span className="flex-1">{a.titel}</span>
                  <span
                    className={`h-2 w-2 shrink-0 self-center bg-eis transition-transform duration-300 ease-[var(--ease-raus)] ${aktiv === a.id ? 'scale-100' : 'scale-0'}`}
                    aria-hidden="true"
                  />
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {/* Abschnitte */}
        <div className="col-span-12 lg:col-span-8 lg:col-start-5">
          {abschnitte.map((a, i) => (
            <section
              key={a.id}
              id={a.id}
              tabIndex={-1}
              aria-labelledby={`${a.id}-titel`}
              className="grid scroll-mt-28 grid-cols-[3.25rem_1fr] gap-x-4 border-b border-linie py-10 sm:grid-cols-[6.5rem_1fr] sm:gap-x-6 sm:py-14 lg:first:pt-10"
            >
              <span className="display umriss-eis text-[clamp(2.6rem,5vw,4.75rem)] leading-[0.8]" aria-hidden="true">
                {nr(i)}
              </span>
              <div className="min-w-0">
                <h2 id={`${a.id}-titel`} className="display-breit text-[clamp(1.35rem,2.4vw,2.25rem)] text-weiss">
                  {a.titel}
                </h2>
                <div className="fliesstext mt-5 break-words text-weiss/90">{a.inhalt}</div>
              </div>
            </section>
          ))}
          {stand && <p className="label mt-10 text-grau">Stand: {stand}</p>}
        </div>
      </div>
    </article>
  );
}

/** Adresse als technischer Block (Betreiber / verantwortliche Stelle) */
export function Adresse({ email, zeilen }: { email: string; zeilen: string[] }) {
  return (
    <address className="not-italic">
      <span className="block text-[length:var(--text-lead)] leading-snug font-semibold text-weiss [font-stretch:92%]">
        {zeilen.map((z) => (
          <span key={z} className="block">
            {z}
          </span>
        ))}
      </span>
      <span className="label mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-grau">
        E-Mail
        <a href={`mailto:${email}`} className="unterstrichen text-[1.0625rem] tracking-normal text-weiss normal-case [font-family:var(--font-sans)]">
          {email}
        </a>
      </span>
    </address>
  );
}
