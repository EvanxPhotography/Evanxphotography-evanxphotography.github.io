/* /bilder/ – alle Bilder aus allen Projekten
 * - Dichter Kontaktbogen: eigenes Raster, Hochformat 1 × 3, Querformat 2 × 3 Felder,
 *   jedes neunte Bild doppelt so gross, Lücken füllt "grid-auto-flow: dense"
 * - Server-HTML in Datenreihenfolge, nach dem Hydrieren zufällig gemischt
 * - Filter pro Projekt (aria-pressed), Wechsel mit kurzer Blende
 * - Klick öffnet die Lightbox mit der gefilterten Liste, mit Link zum Projekt */

import { useEffect, useMemo, useRef, useState } from 'react';
import { alleBilder, projekte, anzahlBilder } from '../data';
import Bild from '../components/Bild';
import { Reveal } from '../components/bewegt';
import { Abschnittskopf } from '../components/Teile';
import { gsap, useGSAP, ScrollTrigger, wenigerBewegung, scrollenZu } from '../lib/bewegung';
import Lightbox, { useLightbox } from '../projekte/Lightbox';
import { mischen, zweistellig, titelBreite } from '../projekte/hilfen';

type Eintrag = (typeof alleBilder)[number];

const ALLE = 'alle';
const anzahlHoch = alleBilder.filter((b) => b.hoch).length;

// Titelgrösse aus der gemessenen Zeichenbreite (in em), inklusive Anzahl in 0.22em
const zusatzBreite = 0.04 + titelBreite(`(${anzahlBilder})`) * 0.22;
const KOPF = {
  schmal: (Math.max(titelBreite('Alle'), titelBreite('Bilder')) + zusatzBreite).toFixed(3),
  breit: (titelBreite('Alle Bilder') + zusatzBreite).toFixed(3),
};

/** Grösse einer Kachel im Raster, abhängig von Format und Position.
 *  Ein Feld ist eine halbe Spalte hoch; alle Höhen sind Vielfache von 3 Feldern,
 *  damit "dense" jede Lücke wieder füllen kann. Querformate werden auf 4:3
 *  beschnitten; alle Kacheln links bündig, dort steht das Wasserzeichen im Bild. */
function kachel(b: Eintrag, i: number) {
  const gross = i % 9 === 4;
  if (b.hoch)
    return gross
      ? { klasse: 'col-span-2 row-span-6', ausschnitt: '0% 50%', sizes: '(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 67vw' }
      : { klasse: 'col-span-1 row-span-3', ausschnitt: '0% 50%', sizes: '(min-width: 1280px) 13vw, (min-width: 1024px) 17vw, (min-width: 640px) 25vw, 34vw' };
  return gross
    ? { klasse: 'col-span-2 row-span-3 sm:col-span-4 sm:row-span-6', ausschnitt: '0% 50%', sizes: '(min-width: 1280px) 50vw, (min-width: 1024px) 67vw, (min-width: 640px) 100vw, 67vw' }
    : { klasse: 'col-span-2 row-span-3', ausschnitt: '0% 50%', sizes: '(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 67vw' };
}

export default function Bilder() {
  const [reihenfolge, setReihenfolge] = useState<Eintrag[]>(alleBilder);
  const [filter, setFilter] = useState(ALLE);
  const [ansage, setAnsage] = useState('');
  const raster = useRef<HTMLDivElement>(null);
  const seite = useRef<HTMLDivElement>(null);
  const wechselt = useRef(false);
  const lb = useLightbox();

  // Nach dem Hydrieren mischen (das Server-HTML bleibt in Datenreihenfolge)
  useEffect(() => setReihenfolge(mischen(alleBilder)), []);

  const liste = useMemo(() => (filter === ALLE ? reihenfolge : reihenfolge.filter((b) => b.projekt.slug === filter)), [filter, reihenfolge]);

  // Kopf einblenden
  useGSAP(
    () => {
      if (wenigerBewegung()) return;
      gsap.from('[data-kopf-teil]', { autoAlpha: 0, y: 18, duration: 0.9, ease: 'raus', stagger: 0.06, delay: 0.35 });
    },
    { scope: seite },
  );

  // Nach jedem Wechsel (Mischen, Filter): sichtbare Kacheln nacheinander einblenden
  useGSAP(
    () => {
      const el = raster.current;
      if (!el) return;
      ScrollTrigger.refresh();
      if (wenigerBewegung()) {
        gsap.set(el, { autoAlpha: 1, y: 0 });
        return;
      }
      const hoehe = window.innerHeight;
      const sichtbar = [...el.querySelectorAll<HTMLElement>('[data-kachel]')].filter((k) => {
        const r = k.getBoundingClientRect();
        return r.top < hoehe && r.bottom > 0;
      });
      gsap.set(el, { autoAlpha: 1, y: 0 });
      gsap.fromTo(
        sichtbar,
        { clipPath: 'inset(100% 0% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.7, ease: 'schnitt', stagger: Math.min(0.03, 0.7 / Math.max(sichtbar.length, 1)), clearProps: 'clipPath' },
      );
      wechselt.current = false;
    },
    { dependencies: [liste], scope: raster },
  );

  const waehlen = (neu: string) => {
    if (neu === filter || wechselt.current) return;
    const anzahl = neu === ALLE ? anzahlBilder : reihenfolge.filter((b) => b.projekt.slug === neu).length;
    const titel = neu === ALLE ? 'alle Projekte' : projekte.find((p) => p.slug === neu)?.titel;
    setAnsage(`${anzahl} Bilder: ${titel}`);
    const el = raster.current;
    // Liegt der Anfang des Rasters über dem Bildschirm, dorthin zurück
    const zurueck = () => {
      if (el && el.getBoundingClientRect().top < 0) scrollenZu(el, -160);
    };
    if (!el || wenigerBewegung()) {
      setFilter(neu);
      requestAnimationFrame(zurueck);
      return;
    }
    wechselt.current = true;
    gsap.to(el, {
      autoAlpha: 0,
      y: 16,
      duration: 0.22,
      ease: 'power2.in',
      onComplete: () => {
        setFilter(neu);
        requestAnimationFrame(zurueck);
      },
    });
  };

  const filterKnoepfe = [{ slug: ALLE, titel: 'Alle', anzahl: anzahlBilder }, ...projekte.map((p) => ({ slug: p.slug, titel: p.titel, anzahl: p.bilder.length }))];

  return (
    <div ref={seite}>
      {/* ------------------------------------------------------------ Kopf */}
      <section className="raster-linien relative pt-32 sm:pt-40">
        <div className="rand [container-type:inline-size]">
          <Abschnittskopf nummer="03" titel="Bilder" zusatz={`Archiv ${projekte[0]?.jahr ?? ''}`} />
          {/* Titel füllt die Breite: auf dem Handy zweizeilig, sonst eine Zeile */}
          <div
            className="mt-10 flex items-start text-[length:min(var(--f-schmal),30rem)] sm:mt-14 sm:text-[length:min(var(--f-breit),30rem)]"
            style={{ ['--f-schmal' as string]: `calc(100cqw / ${KOPF.schmal})`, ['--f-breit' as string]: `calc(100cqw / ${KOPF.breit})` }}
          >
            <Reveal as="h1" art="zeichen" sofort className="display text-[1em] leading-[0.8]">
              <span className="block sm:inline">Alle</span> Bilder
            </Reveal>
            <span data-kopf-teil="" aria-hidden="true" className="display ml-[0.04em] mt-[0.02em] text-[0.22em] text-eis tabular-nums">
              ({anzahlBilder})
            </span>
          </div>
        </div>
        <div className="rand mt-10 grid grid-cols-12 gap-x-4 gap-y-8 border-t border-weiss pt-8 pb-10 sm:mt-14 sm:pb-12">
          <p data-kopf-teil="" className="col-span-12 text-[length:var(--text-lead)] leading-[1.25] [font-stretch:92%] md:col-span-7 lg:col-span-6">
            Alle {anzahlBilder} Bilder aus den Projekten auf einer Seite.
          </p>
          <dl data-kopf-teil="" className="label col-span-12 grid grid-cols-2 gap-x-4 gap-y-4 self-end sm:grid-cols-4 md:col-span-5 md:col-start-8 md:grid-cols-2 lg:col-span-4 lg:col-start-9">
            <Angabe name="Bilder" wert={String(anzahlBilder)} />
            <Angabe name="Projekte" wert={zweistellig(projekte.length)} />
            <Angabe name="Hochformat" wert={String(anzahlHoch)} />
            <Angabe name="Querformat" wert={String(anzahlBilder - anzahlHoch)} />
          </dl>
        </div>
      </section>

      {/* ------------------------------------------------------------ Filter */}
      <div className="rand z-30 border-y border-linie bg-schwarz py-3 lg:sticky lg:top-[calc(var(--kopf-leiste)-1px)]">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <p className="label flex flex-col text-grau">
            <span id="filter-titel">Filter</span>
            <span className="text-weiss tabular-nums" aria-hidden="true">
              <span className="text-eis">{String(liste.length).padStart(3, '0')}</span> / {anzahlBilder}
            </span>
          </p>
          <div role="group" aria-labelledby="filter-titel" className="flex flex-wrap gap-1.5">
            {filterKnoepfe.map((f) => {
              const an = filter === f.slug;
              return (
                <button
                  key={f.slug}
                  type="button"
                  aria-pressed={an}
                  onClick={() => waehlen(f.slug)}
                  className={`label flex items-start gap-1.5 border px-3 py-2 transition-[background-color,color,border-color] duration-200 ${
                    an ? 'border-eis bg-eis text-schwarz' : 'border-linie bg-schwarz text-weiss hover:border-eis hover:text-eis'
                  }`}
                >
                  {f.titel}
                  <span className={`text-[0.6875rem] tabular-nums ${an ? 'text-schwarz' : 'text-grau'}`}>{f.anzahl}</span>
                </button>
              );
            })}
          </div>
        </div>
        <p className="sr-only" aria-live="polite">
          {ansage}
        </p>
      </div>

      {/* ------------------------------------------------------------ Kontaktbogen */}
      <section aria-labelledby="bogen-titel" className="rand pt-[3px] pb-24 sm:pb-36 [container-type:inline-size]">
        <h2 id="bogen-titel" className="sr-only">{filter === ALLE ? 'Alle Bilder' : `Bilder aus ${projekte.find((p) => p.slug === filter)?.titel}`}</h2>
        <div
          ref={raster}
          className="grid grid-flow-dense [--luecke:3px] [--spalten:3] sm:[--spalten:4] lg:[--spalten:6] xl:[--spalten:8]"
          style={{
            gap: 'var(--luecke)',
            gridTemplateColumns: 'repeat(var(--spalten), minmax(0, 1fr))',
            gridAutoRows: 'calc((100cqw - (var(--spalten) - 1) * var(--luecke)) / var(--spalten) / 2)',
          }}
        >
          {liste.map((b, i) => {
            const k = kachel(b, i);
            return (
              <button
                key={b.key}
                type="button"
                data-kachel=""
                data-cursor="Ansehen"
                aria-haspopup="dialog"
                aria-label={`Bild ${i + 1} von ${liste.length} vergrössern: ${b.alt} (${b.projekt.titel})`}
                onClick={(e) => lb.oeffnen(i, e.currentTarget)}
                className={`group relative block overflow-hidden text-left focus-visible:z-10 ${k.klasse}`}
              >
                <Bild
                  bild={b}
                  sizes={k.sizes}
                  verhaeltnis="auto"
                  ausschnitt={k.ausschnitt}
                  className="h-full"
                  imgClassName="transition-[opacity,transform] duration-700 ease-[var(--ease-raus)] group-hover:scale-[1.05]"
                />
                <span
                  aria-hidden="true"
                  className="label pointer-events-none absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-between gap-2 bg-eis px-2 py-1.5 text-schwarz transition-transform duration-300 ease-[var(--ease-raus)] group-hover:translate-y-0 group-focus-visible:translate-y-0"
                >
                  <span className="truncate">{b.projekt.titel}</span>
                  <span className="tabular-nums">{String(i + 1).padStart(3, '0')}</span>
                </span>
                <span aria-hidden="true" className="pointer-events-none absolute inset-0 border-2 border-eis opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100" />
              </button>
            );
          })}
        </div>
      </section>

      <Lightbox bilder={liste} mitProjekt {...lb.props} />
    </div>
  );
}

function Angabe({ name, wert }: { name: string; wert: string }) {
  return (
    <div className="border-t border-linie pt-2">
      <dt className="text-grau">{name}</dt>
      <dd className="mt-1 text-weiss">{wert}</dd>
    </div>
  );
}
