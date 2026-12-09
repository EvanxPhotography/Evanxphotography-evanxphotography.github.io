/* Kopfleiste (fest oben) und Scroll-Fortschritt.
 * Eine durchgehende schwarze Leiste mit harter Kante unten: links das Logo-Feld,
 * rechts der Menü-Knopf als hellblauer Block.
 * Höhe: --kopf-leiste in index.css. */

import { useRef } from 'react';
import { TLink } from './Uebergang';
import { ScrollTrigger, useGSAP } from '../lib/bewegung';

type Props = { menueOffen: boolean; onMenue: () => void; knopfRef: React.RefObject<HTMLButtonElement | null> };

export default function Kopfzeile({ menueOffen, onMenue, knopfRef }: Props) {
  return (
    <header className="fixed inset-x-0 top-0 z-[60] flex h-[var(--kopf-leiste)] items-stretch justify-between border-b border-linie bg-schwarz">
      <TLink to="/" className="group flex items-stretch border-r border-linie" aria-label="evanxphotography – zur Startseite">
        <span
          className="display grid aspect-square h-full place-items-center bg-eis pt-0.5 text-[1.65rem] text-schwarz transition-colors duration-200 group-hover:bg-hell sm:text-[1.85rem]"
          aria-hidden="true"
        >
          EW
        </span>
        <span className="label hidden flex-col justify-center px-4 leading-tight sm:flex" aria-hidden="true">
          <span>Evan Winter</span>
          <span className="text-grau transition-colors duration-200 group-hover:text-weiss">Fotografie</span>
        </span>
      </TLink>

      <button
        ref={knopfRef}
        type="button"
        onClick={onMenue}
        aria-expanded={menueOffen}
        aria-controls="menue"
        className="label flex items-center gap-3 border-l border-linie bg-eis px-5 text-schwarz transition-colors duration-200 hover:bg-hell sm:gap-4 sm:px-7"
      >
        <span>{menueOffen ? 'Schliessen' : 'Menü'}</span>
        <span className="relative block h-3 w-5" aria-hidden="true">
          <span className={`absolute left-0 block h-0.5 w-full bg-schwarz transition-transform duration-300 ${menueOffen ? 'top-[5px] rotate-45' : 'top-0'}`} />
          <span className={`absolute left-0 block h-0.5 bg-schwarz transition-all duration-300 ${menueOffen ? 'top-[5px] w-full -rotate-45' : 'top-[10px] w-3/5'}`} />
        </span>
      </button>
    </header>
  );
}

/** Dünner hellblauer Balken an der Unterkante der Kopfleiste: wie weit die Seite gescrollt ist */
export function Fortschritt() {
  const balken = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const el = balken.current;
    if (!el) return;
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        el.style.transform = `scaleX(${self.progress.toFixed(4)})`;
      },
    });
    return () => st.kill();
  });
  return (
    <div className="pointer-events-none fixed inset-x-0 top-[calc(var(--kopf-leiste)-2px)] z-[61] h-[2px]" aria-hidden="true">
      <div ref={balken} className="h-full origin-left bg-eis" style={{ transform: 'scaleX(0)' }} />
    </div>
  );
}
