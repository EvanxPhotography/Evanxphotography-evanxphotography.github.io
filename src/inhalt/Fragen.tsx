/* Häufige Fragen als Akkordeon mit <details>/<summary>.
 * Funktioniert ohne JavaScript und mit der Tastatur (Enter/Leertaste auf der Frage).
 * Offene Frage: Zeile wird hellblau, das Plus wird zum Minus. */

import type { MouseEvent, ReactNode } from 'react';
import { site } from '../data';
import { FRAGEN } from '../data/fragen';
import { scrollenZu } from '../lib/bewegung';
import './inhalt.css';

/** Auf derselben Seite weich zum Formular scrollen und das erste Feld fokussieren */
function zumFormular(e: MouseEvent<HTMLAnchorElement>) {
  const ziel = document.getElementById('anfrage');
  if (!ziel) return;
  e.preventDefault();
  scrollenZu(ziel, -110);
  ziel.querySelector<HTMLInputElement>('input:not([type="hidden"])')?.focus({ preventScroll: true });
}

/** Antworten mit Links. Der Text dazu steht in src/data/fragen.ts und muss dazu passen. */
const MIT_LINKS: Record<string, ReactNode> = {
  buchen: (
    <>
      Über das{' '}
      <a href="#anfrage" onClick={zumFormular}>
        Kontaktformular
      </a>
      , per <a href={`mailto:${site.email}`}>E-Mail</a> oder auf{' '}
      <a href={site.instagram} target="_blank" rel="noopener">
        Instagram
      </a>
      .
    </>
  ),
};

export default function Fragen() {
  return (
    <ol className="border-t-2 border-weiss">
      {FRAGEN.map((f, i) => (
        <li key={f.id} className="border-b-2 border-weiss">
          <details className="frage group" id={`frage-${f.id}`}>
            <summary className="flex cursor-pointer items-center gap-4 px-0 py-5 transition-[background-color,color,padding] duration-300 ease-[var(--ease-raus)] select-none [details:not([open])>&]:hover:text-eis group-open:bg-eis group-open:px-4 group-open:text-schwarz sm:gap-6 sm:py-6 sm:group-open:px-6">
              <span className="label w-6 shrink-0 text-eis group-open:text-schwarz" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="display-breit flex-1 text-[clamp(1.2rem,2.1vw,2.1rem)] transition-transform duration-300 ease-[var(--ease-raus)] group-hover:translate-x-1">
                {f.frage}
              </span>
              <PlusMinus />
            </summary>
            <div className="frage-antwort border-l-2 border-eis py-6 pr-2 pl-6 sm:ml-[calc(1.5rem+1.5rem)] sm:py-8 sm:pl-8">
              <p className="fliesstext text-weiss">{MIT_LINKS[f.id] ?? f.antwort}</p>
            </div>
          </details>
        </li>
      ))}
    </ol>
  );
}

/** Eigenes Plus/Minus: zwei Balken, der senkrechte klappt beim Öffnen weg */
function PlusMinus() {
  return (
    <span className="relative grid h-10 w-10 shrink-0 place-items-center border-2 border-current sm:h-12 sm:w-12" aria-hidden="true">
      <span className="absolute h-[2px] w-4 bg-current sm:w-5" />
      <span className="absolute h-4 w-[2px] bg-current transition-transform duration-300 ease-[var(--ease-schnitt)] group-open:scale-y-0 sm:h-5" />
    </span>
  );
}
