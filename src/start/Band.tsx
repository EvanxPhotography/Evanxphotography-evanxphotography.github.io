/* Laufschrift-Band unter dem Hero: hellblaues, schräges Band mit Orten und Themen,
 * darunter ein zweites Band in Gegenrichtung als Umriss. */

import { Laufschrift } from '../components/bewegt';
import { projekte } from '../data';

// Orte in dieser Reihenfolge, aber nur, wenn es dort wirklich ein Projekt gibt; dazu die Themen
const orte = ['Kreuzlingen', 'Konstanz', 'Amriswil'].filter((o) => projekte.some((p) => p.ort === o));
const themen = ['Konzerte', 'Festivals', 'Gottesdienste'];

/** Trennzeichen: kleines Achteck mit Öffnung, wie eine geschlossene Blende */
function Trenner({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="-50 -50 100 100" className={`mx-[0.32em] h-[0.62em] w-[0.62em] shrink-0 self-center ${className}`} aria-hidden="true" focusable="false">
      <polygon points={achteck(50)} fill="currentColor" />
      <polygon points={achteck(17, Math.PI / 8)} fill="var(--trenner-loch, var(--color-eis))" />
    </svg>
  );
}

function achteck(r: number, drehung = Math.PI / 8) {
  return Array.from({ length: 8 }, (_, i) => {
    const w = (i / 8) * Math.PI * 2 + drehung;
    return `${(r * Math.cos(w)).toFixed(2)},${(r * Math.sin(w)).toFixed(2)}`;
  }).join(' ');
}

export default function Band() {
  const woerter = [...orte, ...themen];
  return (
    <div className="relative z-20 -mt-[3vw] overflow-hidden pt-[2vw] pb-[3vw]">
      {/* Hauptband: hellblau, leicht schräg */}
      <div className="relative -mx-[4vw] -rotate-2 border-y-2 border-schwarz bg-eis text-schwarz [--trenner-loch:var(--color-eis)]">
        <Laufschrift dauer={34} className="py-[0.9vw]">
          <ul className="flex items-center">
            {woerter.map((w) => (
              <li key={w} className="display flex items-center pt-[0.06em] text-[clamp(3.5rem,11vw,11.5rem)]">
                {w}
                <Trenner />
              </li>
            ))}
          </ul>
        </Laufschrift>
      </div>

      {/* Zweites Band: Umriss, Gegenrichtung, liegt etwas tiefer und weniger schräg */}
      <div className="relative -mx-[4vw] mt-[0.5vw] rotate-1 border-b border-linie text-eis" aria-hidden="true">
        <Laufschrift dauer={46} rueckwaerts className="py-[0.6vw]">
          <div className="flex items-center">
            {[...themen, ...orte].map((w) => (
              <span key={w} className="display umriss flex items-center pt-[0.06em] text-[clamp(2.5rem,6.5vw,7rem)]">
                {w}
                <Trenner className="[--trenner-loch:var(--color-schwarz)]" />
              </span>
            ))}
          </div>
        </Laufschrift>
      </div>
    </div>
  );
}
