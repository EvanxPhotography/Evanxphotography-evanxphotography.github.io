/* Über mich
 * 1. Riesiger Titel, daneben das Porträt (mittelgross, mit Sucherecken und Bildunterschrift)
 * 2. Zwei nummerierte Textblöcke: Unterwegs, Daneben
 * 3. Datenblatt, nur mit belegten Angaben
 * 4. Link zur Anfrage
 * Texte aus der bisherigen Website. */

import type { ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import Bild from '../components/Bild';
import { Maske } from '../components/bewegt';
import { TLink } from '../components/Uebergang';
import Titel, { Kennung } from '../inhalt/Titel';
import { portrait, projekte, site } from '../data';
import '../inhalt/inhalt.css';

// Projekte aus dem Jahr 2026, aus den Daten gezählt
const PROJEKTJAHR = '2026';
const projekte2026 = projekte.filter((p) => p.jahr === PROJEKTJAHR);

// Seitenverhältnis des Porträts als kurze Angabe, z. B. 1066 × 1600 → "2:3"
const verhaeltnis = (() => {
  const r = portrait.breite / portrait.hoehe;
  const bekannt: [number, string][] = [[2 / 3, '2:3'], [3 / 4, '3:4'], [4 / 5, '4:5'], [3 / 2, '3:2'], [1, '1:1']];
  return bekannt.find(([v]) => Math.abs(v - r) < 0.01)?.[1] ?? `${portrait.breite} × ${portrait.hoehe}`;
})();

const TEXTE = [
  {
    titel: 'Unterwegs',
    text: 'Meistens bin ich mit der Kamera an Konzerten und Festivals oder in Gottesdiensten unterwegs, rund um Kreuzlingen, Konstanz und Amriswil. Manchmal filme ich auch oder mache den Livestream.',
  },
  {
    titel: 'Daneben',
    text: 'Wenn ich nicht fotografiere, spiele ich Fussball oder Klavier. Gerade mache ich eine Ausbildung in Informatik. Was ich dort lerne, brauche ich oft auch für meine Projekte, zum Beispiel für diese Website.',
  },
];

export default function UeberMich() {
  return (
    <>
      {/* ---------------------------------------------------------------- Kopf */}
      <section className="relative overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-28">
        <div className="raster-linien absolute inset-0" aria-hidden="true" />
        <div className="rand relative">
          <Kennung nummer="04/05" titel="Über mich" />

          <div className="relative mt-12 grid grid-cols-12 gap-x-4 sm:mt-16 lg:mt-20">
            <Titel
              text="Über mich"
              zeilen={[{ text: 'Über' }, { text: 'mich', className: 'umriss-eis pl-[14%] lg:pl-[22%]' }]}
              className="relative z-10 col-span-12 text-[clamp(5.5rem,30vw,9rem)] sm:text-[clamp(7rem,22vw,20rem)] lg:col-span-9 lg:row-start-1 lg:text-[clamp(9rem,21vw,24rem)]"
            />

            {/* Porträt: versetzt im Raster, nicht als Hero */}
            <figure className="relative col-span-7 col-start-6 mt-10 sm:col-span-5 sm:col-start-8 lg:col-span-3 lg:col-start-10 lg:row-start-1 lg:mt-[4vw] lg:self-start">
              <div className="relative">
                <Sucherecken />
                <Maske sofort verzoegerung={0.25} className="relative overflow-hidden">
                  <Bild bild={portrait} sizes="(min-width: 1024px) 24vw, (min-width: 640px) 42vw, 58vw" eager className="w-full" ausschnitt="50% 30%" />
                </Maske>
              </div>
              <figcaption className="label mt-4 flex items-baseline justify-between gap-3 text-grau">
                <span>
                  <span className="text-eis">Abb. 01</span> — {site.name}
                </span>
                <span aria-hidden="true">{verhaeltnis}</span>
              </figcaption>
            </figure>
          </div>

          {/* Einstieg */}
          <div className="mt-14 grid grid-cols-12 gap-x-4 sm:mt-20">
            <p className="col-span-12 text-[length:var(--text-titel)] leading-[1.08] font-semibold [font-stretch:88%] lg:col-span-7">
              Ich bin {site.name}, 16 Jahre alt, und fotografiere <span className="text-eis">seit ein paar Jahren.</span>
            </p>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- Texte */}
      <div className="rand">
        {TEXTE.map((t, i) => (
          <section key={t.titel} aria-labelledby={`text-${i}`} className="grid grid-cols-12 gap-x-4 gap-y-5 border-t-2 border-weiss py-10 sm:py-14">
            <div className="col-span-12 flex items-baseline gap-4 lg:col-span-4">
              <span className="label text-eis" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h2 id={`text-${i}`} className="display text-[clamp(2.75rem,6vw,5.5rem)]">
                {t.titel}
              </h2>
            </div>
            <p className="col-span-12 text-[length:var(--text-lead)] leading-snug [font-stretch:95%] lg:col-span-7 lg:col-start-6">{t.text}</p>
          </section>
        ))}
      </div>

      {/* ---------------------------------------------------------------- Datenblatt */}
      <section aria-labelledby="datenblatt-titel" className="rand relative grid grid-cols-12 gap-x-4 gap-y-10 py-24 sm:py-32">
        <div className="col-span-12 lg:col-span-4">
          <Kennung nummer="03" titel="Fakten" />
          <h2 id="datenblatt-titel" className="display mt-8 text-[length:var(--text-display)]">
            Daten&shy;blatt
          </h2>
          <p className="label mt-6 text-grau">Stand Dezember 2026</p>
        </div>

        <dl className="col-span-12 border-t-2 border-weiss lg:col-span-8">
          {/* TODO: Seit wann fotografierst du genau (Jahr)? Welche Kamera benutzt du? Beides nur ergänzen, wenn du es erwähnen
              willst, dann als weitere <Zeile> hier im Datenblatt. */}
          <Zeile nr="01" begriff="Alter">
            <span className="display text-[clamp(4rem,9vw,8rem)] leading-[0.8] text-eis">16</span>
          </Zeile>
          <Zeile nr="02" begriff="Region">
            <span className="block">Bodensee / Thurgau</span>
            <span className="mt-2 block text-[1.0625rem] leading-snug font-normal tracking-normal text-grau normal-case [font-stretch:100%]">
              Kreuzlingen, Konstanz, Amriswil und Umgebung
            </span>
          </Zeile>
          <Zeile nr="03" begriff="Schwerpunkte">
            <span className="flex flex-wrap gap-2">
              {['Konzerte', 'Festivals', 'Gottesdienste'].map((s) => (
                <span key={s} className="label border-2 border-weiss px-3 py-2 text-weiss">
                  {s}
                </span>
              ))}
              <span className="label border-2 border-dashed border-grau px-3 py-2 text-grau">Manchmal Film und Livestream</span>
            </span>
          </Zeile>
          <Zeile nr="04" begriff="Ausbildung">
            Informatik
          </Zeile>
          <Zeile nr="05" begriff={`Projekte ${PROJEKTJAHR}`}>
            <span className="flex items-baseline gap-4">
              <span className="display text-[clamp(3rem,6vw,5.5rem)] leading-[0.8] text-eis">{String(projekte2026.length).padStart(2, '0')}</span>
            </span>
            <span className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-[1rem] font-normal tracking-normal normal-case [font-stretch:100%]">
              {projekte2026.map((p) => (
                <TLink key={p.slug} to={p.pfad} className="unterstrichen text-weiss hover:text-eis">
                  {p.titel}
                </TLink>
              ))}
            </span>
          </Zeile>
          <Zeile nr="06" begriff="Instagram">
            <a href={site.instagram} target="_blank" rel="noopener" className="group inline-flex items-center gap-2 normal-case hover:text-eis">
              <span className="unterstrichen">{site.instagramName}</span>
              <ArrowUpRight className="h-[0.8em] w-[0.8em] transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" aria-hidden="true" />
              <span className="sr-only">(öffnet Instagram in einem neuen Tab)</span>
            </a>
          </Zeile>
        </dl>
      </section>

      {/* ---------------------------------------------------------------- Anfrage */}
      <div className="rand pb-24 sm:pb-32">
        <TLink
          to="/kontakt/#anfrage"
          data-cursor="Schreiben"
          className="group relative flex flex-col gap-6 overflow-hidden border-2 border-weiss p-6 sm:flex-row sm:items-end sm:justify-between sm:p-10"
        >
          {/* hellblaue Fläche fährt beim Darüberfahren von links herein */}
          <span
            className="absolute inset-0 origin-left scale-x-0 bg-eis transition-transform duration-500 ease-[var(--ease-schnitt)] group-hover:scale-x-100 group-focus-visible:scale-x-100"
            aria-hidden="true"
          />
          <span className="relative">
            <span className="label block text-grau transition-colors group-hover:text-grau-dunkel group-focus-visible:text-grau-dunkel">
              Wenn du Fotos für einen Anlass brauchst,
            </span>
            <span className="display mt-4 block text-[length:var(--text-display)] transition-colors group-hover:text-schwarz group-focus-visible:text-schwarz">
              schreib mir
            </span>
            <span className="mt-3 block text-[length:var(--text-lead)] [font-stretch:95%] transition-colors group-hover:text-schwarz group-focus-visible:text-schwarz">
              über das Kontaktformular.
            </span>
          </span>
          <span className="relative grid h-16 w-16 shrink-0 place-items-center border-2 border-weiss bg-eis text-schwarz transition-colors group-hover:border-schwarz group-hover:bg-schwarz group-hover:text-eis sm:h-24 sm:w-24">
            <ArrowUpRight className="h-8 w-8 sm:h-12 sm:w-12" aria-hidden="true" />
          </span>
        </TLink>
      </div>
    </>
  );
}

/** Eine Zeile im Datenblatt */
function Zeile({ nr, begriff, children }: { nr: string; begriff: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[2.25rem_1fr] gap-x-3 gap-y-3 border-b border-linie py-6 sm:grid-cols-[3rem_11rem_1fr] sm:gap-x-4 sm:py-8">
      <span className="label pt-1 text-eis" aria-hidden="true">
        {nr}
      </span>
      <dt className="label pt-1 text-grau">{begriff}</dt>
      <dd className="col-span-2 col-start-1 display-breit text-[clamp(1.5rem,2.8vw,2.6rem)] sm:col-span-1 sm:col-start-3">{children}</dd>
    </div>
  );
}

/** Vier Ecken wie im Sucher einer Kamera, rund um das Porträt */
function Sucherecken() {
  const ecke = 'pointer-events-none absolute z-10 h-5 w-5 border-eis sm:h-7 sm:w-7';
  return (
    <span aria-hidden="true">
      <span className={`${ecke} -top-3 -left-3 border-t-2 border-l-2`} />
      <span className={`${ecke} -top-3 -right-3 border-t-2 border-r-2`} />
      <span className={`${ecke} -bottom-3 -left-3 border-b-2 border-l-2`} />
      <span className={`${ecke} -right-3 -bottom-3 border-r-2 border-b-2`} />
    </span>
  );
}
