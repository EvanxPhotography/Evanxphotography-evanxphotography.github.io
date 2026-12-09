/* Danke (nach dem Absenden des Formulars)
 * Grosse Bestätigung, zwei Wege zurück, unten eine fahrende Zielflagge. */

import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { TLink } from '../components/Uebergang';
import { Magnetisch } from '../components/bewegt';
import Titel, { Kennung } from '../inhalt/Titel';
import '../inhalt/inhalt.css';

export default function Danke() {
  return (
    <section className="relative flex min-h-[100svh] flex-col overflow-hidden pt-32 sm:pt-40">
      <div className="raster-linien absolute inset-0" aria-hidden="true" />

      <div className="rand relative flex flex-1 flex-col">
        <Kennung nummer="05/05" titel="Kontakt">
          Anfrage
        </Kennung>

        <Titel
          text="Danke für deine Nachricht"
          zeilen={[
            { text: 'Danke', className: 'text-eis text-[length:var(--text-mega)] leading-[0.8]' },
            { text: 'für deine', className: 'mt-[0.12em] pl-[8%] sm:pl-[30%]' },
            { text: 'Nachricht', className: 'umriss pl-[8%] sm:pl-[30%]' },
          ]}
          className="mt-10 text-[clamp(2.9rem,13vw,4.5rem)] sm:mt-14 sm:text-[length:var(--text-display)] lg:text-[clamp(4rem,6.6vw,8rem)]"
        />

        <div className="mt-12 mb-16 grid grid-cols-12 gap-x-4 gap-y-10 sm:mt-16 lg:mt-auto lg:mb-12 lg:items-end lg:pt-10">
          <p className="col-span-12 max-w-[24ch] text-[length:var(--text-titel)] leading-[1.08] font-semibold [font-stretch:88%] lg:col-span-6 lg:text-[clamp(1.5rem,2.4vw,2.5rem)]">
            Ich melde mich so schnell wie möglich bei dir.
          </p>
          <nav aria-label="Weiter" className="col-span-12 flex flex-wrap items-center gap-x-8 gap-y-5 lg:col-span-6 lg:justify-end">
            <Magnetisch>
              <TLink to="/projekte/" className="knopf" data-cursor="Ansehen">
                Projekte ansehen <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </TLink>
            </Magnetisch>
            <TLink to="/" className="label group inline-flex items-center gap-2 py-3 text-weiss hover:text-eis">
              <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" aria-hidden="true" />
              <span className="unterstrichen">Zurück zur Startseite</span>
            </TLink>
          </nav>
        </div>
      </div>

      {/* Zielflagge: Schachbrett in Eisblau und Schwarz, läuft langsam (nur Schmuck) */}
      <div className="relative border-y-2 border-weiss" aria-hidden="true">
        <div className="zielflagge zielflagge-faehrt h-14 [--feld:1.75rem] sm:h-20 sm:[--feld:2.5rem]" />
      </div>
    </section>
  );
}
