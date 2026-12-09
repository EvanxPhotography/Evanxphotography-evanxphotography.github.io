/* 01 / Profil: grosse Aussage (Wort für Wort), technische Kennzahlen, Link zu "Über mich" */

import { ArrowUpRight } from 'lucide-react';
import { Reveal } from '../components/bewegt';
import { Abschnittskopf } from '../components/Teile';
import { TLink } from '../components/Uebergang';
import { projekte, anzahlBilder, site } from '../data';

// Kennzahlen, alle aus den Daten berechnet
const orte = new Set(projekte.map((p) => p.ort).filter(Boolean));
const KENNZAHLEN = [
  { name: 'Projekte', wert: String(projekte.length).padStart(2, '0') },
  { name: 'Bilder', wert: String(anzahlBilder) },
  { name: 'Orte', wert: String(orte.size).padStart(2, '0') },
  { name: 'Jahr', wert: site.jahr },
];

const AUSSAGE = 'Ich fotografiere Konzerte, Festivals und Gottesdienste am Bodensee und im Thurgau.';

export default function Profil() {
  return (
    <section aria-labelledby="profil-titel" className="raster-linien relative bg-schwarz pt-[clamp(3.5rem,7vw,7rem)] pb-[clamp(5rem,10vw,10rem)]">
      <div className="rand">
        <h2 id="profil-titel" className="sr-only">
          Profil
        </h2>
        <div aria-hidden="true">
          <Abschnittskopf nummer="01" titel="Profil" />
        </div>

        <div className="mt-[clamp(2.5rem,6vw,6rem)] grid grid-cols-12 gap-x-4">
          {/* Aussage: gross, schmal geschnitten, Themen hellblau. Die Wort-für-Wort-Fassung ist
              für Screenreader ausgeblendet, sie lesen den Klartext daneben. */}
          <p className="col-span-12 text-[clamp(2.1rem,5.4vw,6.2rem)] leading-[0.98] font-extrabold tracking-[-0.022em] [font-stretch:72%] lg:col-span-11">
            <span className="sr-only">{AUSSAGE}</span>
            <Reveal as="span" art="woerter" className="block" aria-hidden="true">
              Ich fotografiere <span className="text-eis">Konzerte</span>, <span className="text-eis">Festivals</span> und <span className="text-eis">Gottesdienste</span>{' '}
              am Bodensee und im Thurgau.
            </Reveal>
          </p>
        </div>

        <div className="mt-[clamp(3rem,7vw,7rem)] grid grid-cols-12 gap-x-4 gap-y-12">
          {/* Kennzahlen als technische Tabelle */}
          <dl className="col-span-12 grid grid-cols-2 border-t border-weiss/60 sm:grid-cols-4 lg:col-span-6 lg:grid-cols-2">
            {KENNZAHLEN.map((k, i) => (
              <div
                key={k.name}
                className={`flex flex-col justify-between gap-6 border-b border-linie py-4 pr-4 ${i % 2 ? 'border-l pl-4' : ''} sm:border-l sm:pl-4 sm:first:border-l-0 sm:first:pl-0 lg:[&:nth-child(odd)]:border-l-0 lg:[&:nth-child(odd)]:pl-0`}
              >
                <dt className="label flex justify-between text-grau">
                  <span>{k.name}</span>
                  <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                </dt>
                <dd className="display text-[clamp(3.5rem,7vw,7.5rem)] tabular-nums">{k.wert}</dd>
              </div>
            ))}
          </dl>

          {/* Link zur Seite Über mich, unten in der Spalte */}
          <div className="col-span-12 flex flex-col justify-end lg:col-span-5 lg:col-start-8">
            <TLink
              to="/ueber-mich/"
              className="group flex items-center justify-between border-y-2 border-weiss py-5 transition-colors duration-300 hover:border-eis hover:text-eis"
            >
              <span className="display text-[clamp(2rem,3.4vw,3.4rem)]">Mehr über mich</span>
              <span className="grid h-12 w-12 place-items-center bg-eis text-schwarz transition-transform duration-500 ease-[var(--ease-raus)] group-hover:rotate-45" aria-hidden="true">
                <ArrowUpRight className="h-6 w-6" />
              </span>
            </TLink>
          </div>
        </div>
      </div>
    </section>
  );
}
