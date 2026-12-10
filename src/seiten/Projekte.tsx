/* /projekte/ – Index aller Projekte
 * - Riesiger Seitentitel mit Anzahl
 * - Projekte als grosse typografische Zeilen mit harten Linien (kein Kartenraster)
 * - Mit Maus: Zeile füllt sich hellblau, ein Vorschaubild folgt dem Zeiger (clip-path)
 * - Auf Touch: kleines Bild direkt in der Zeile
 * - Darunter ein laufender Streifen mit Titelbildern und der Weg zu "Alle Bilder" */

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { projekte, anzahlBilder, type Projekt } from '../data';
import Bild from '../components/Bild';
import { TLink } from '../components/Uebergang';
import { Reveal, Laufschrift, Magnetisch } from '../components/bewegt';
import { Abschnittskopf } from '../components/Teile';
import { gsap, useGSAP, wenigerBewegung, feinerZeiger } from '../lib/bewegung';
import { zweistellig, titelBreite, UMRISS } from '../projekte/hilfen';

// Feste Angaben aus den Daten (für Server und Browser gleich)
const jahre = [...new Set(projekte.map((p) => p.jahr))];
const orte = [...new Set(projekte.map((p) => p.ort).filter(Boolean))];
const ZAHLWORT = ['Null', 'Ein', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs', 'Sieben', 'Acht', 'Neun', 'Zehn', 'Elf', 'Zwölf'];
const anzahlWort = ZAHLWORT[projekte.length] ?? String(projekte.length);
const ZAHL = zweistellig(projekte.length);
const KOPF_BREITE = (titelBreite('Projekte') + 0.04 + titelBreite(`(${ZAHL})`) * 0.22).toFixed(3);

export default function Projekte() {
  // Hervorgehobene Zeile; zeiger = über die Maus (nur dann folgt das Vorschaubild)
  const [aktiv, setAktiv] = useState<{ i: number; zeiger: boolean } | null>(null);
  const [mitZeiger, setMitZeiger] = useState(false);
  const kopf = useRef<HTMLElement>(null);

  // Vorschaubild am Zeiger nur mit Maus/Trackpad (nach dem Hydrieren entschieden)
  useEffect(() => setMitZeiger(feinerZeiger()), []);

  // Kopf: Linien und Angaben kurz nach dem Titel einblenden
  useGSAP(
    () => {
      if (wenigerBewegung()) return;
      gsap.from('[data-kopf-teil]', { autoAlpha: 0, y: 18, duration: 0.9, ease: 'raus', stagger: 0.06, delay: 0.35 });
      gsap.from('[data-kopf-linie]', { scaleX: 0, transformOrigin: 'left center', duration: 1.2, ease: 'schnitt', delay: 0.2 });
    },
    { scope: kopf },
  );

  return (
    <>
      {/* ------------------------------------------------------------ Kopf */}
      <section ref={kopf} className="raster-linien relative overflow-hidden pt-32 sm:pt-40">
        <div className="rand [container-type:inline-size]">
          <Abschnittskopf nummer="02" titel="Projekte" zusatz={`Index ${jahre.join(' / ')}`} />
          {/* Titel füllt die Breite genau aus (Grösse aus der gemessenen Zeichenbreite) */}
          <div className="relative mt-10 flex items-start sm:mt-14" style={{ fontSize: `min(calc(100cqw / ${KOPF_BREITE}), 30rem)` }}>
            <Reveal as="h1" art="zeichen" sofort className="display text-[1em] leading-[0.8] whitespace-nowrap">
              Projekte
            </Reveal>
            <span data-kopf-teil="" aria-hidden="true" className="display ml-[0.04em] mt-[0.02em] text-[0.22em] text-eis tabular-nums">
              ({ZAHL})
            </span>
          </div>
        </div>

        <div data-kopf-linie="" className="mt-8 h-px bg-weiss sm:mt-12" aria-hidden="true" />
        <div className="rand grid grid-cols-12 gap-x-4 gap-y-8 py-8 sm:py-10">
          <p data-kopf-teil="" className="col-span-12 text-[length:var(--text-lead)] leading-[1.25] [font-stretch:92%] md:col-span-7 lg:col-span-6">
            {anzahlWort} Projekte aus dem Jahr {jahre.join(' und ')}. Konzerte, Festivals und Events am Bodensee und im Thurgau.
          </p>
          <dl data-kopf-teil="" className="label col-span-12 grid grid-cols-2 gap-x-4 gap-y-4 self-end sm:grid-cols-4 md:col-span-5 md:col-start-8 md:grid-cols-2 lg:col-span-4 lg:col-start-9">
            <Angabe name="Projekte" wert={zweistellig(projekte.length)} />
            <Angabe name="Bilder" wert={String(anzahlBilder)} />
            <Angabe name="Jahr" wert={jahre.join(' / ')} />
            <Angabe name="Orte" wert={orte.join(' · ')} />
          </dl>
        </div>
      </section>

      {/* ------------------------------------------------------------ Liste */}
      <section aria-labelledby="liste-titel" className="relative pb-24 sm:pb-36">
        <h2 id="liste-titel" className="sr-only">
          Alle Projekte
        </h2>
        {/* Spaltenköpfe wie in einer Tabelle (nur breit) */}
        <div className="rand label hidden grid-cols-12 gap-x-4 border-y border-linie py-3 text-grau lg:grid" aria-hidden="true">
          <span className="col-span-1">Nr.</span>
          <span className="col-span-6">Projekt</span>
          <span className="col-span-2">Datum / Ort</span>
          <span className="col-span-2">Kategorie</span>
          <span className="col-span-1 text-right">Bilder</span>
        </div>
        <ul className="border-t border-linie lg:border-t-0" onPointerLeave={() => setAktiv(null)}>
          {projekte.map((p, i) => (
            <Zeile
              key={p.slug}
              projekt={p}
              aktiv={aktiv?.i === i}
              gedimmt={aktiv !== null && aktiv.i !== i}
              onAktiv={(an, zeiger) => setAktiv((a) => (an ? { i, zeiger } : a?.i === i ? null : a))}
            />
          ))}
        </ul>
        {mitZeiger && <Vorschau aktiv={aktiv?.zeiger ? aktiv.i : null} />}
      </section>

      {/* ------------------------------------------------------------ Streifen */}
      <div aria-hidden="true" className="schnitt-oben schnitt-unten relative overflow-hidden bg-eis py-[7vw] text-schwarz">
        <div className="-rotate-2 py-6">
          <Laufschrift dauer={46}>
            {projekte.map((p) => (
              <div key={p.slug} className="flex items-center gap-5 pr-5 sm:gap-8 sm:pr-8">
                {/* Bild mit Startnummer als Schild */}
                <span className="relative block shrink-0">
                  <Bild bild={p.titelbild} sizes="(min-width: 768px) 30vw, 60vw" dekorativ className="h-[clamp(8rem,17vw,16rem)] w-auto border-2 border-schwarz" />
                  <span className="label absolute top-0 left-0 bg-schwarz px-2 py-1 text-eis">{p.nummer}</span>
                </span>
                <span className="display text-[clamp(2.5rem,7vw,7rem)] whitespace-nowrap">{p.titel}</span>
                <span className="h-[0.9em] w-[0.9em] shrink-0 bg-schwarz text-[clamp(1rem,2vw,2rem)]" />
              </div>
            ))}
          </Laufschrift>
        </div>
      </div>

      {/* ------------------------------------------------------------ Alle Bilder */}
      <section className="rand relative grid grid-cols-12 gap-x-4 gap-y-10 pt-24 pb-28 sm:pt-32 sm:pb-40">
        <Abschnittskopf nummer="03" titel="Alle Bilder" className="col-span-12" />
        <h2 className="display col-span-12 text-[length:var(--text-display)] lg:col-span-7">
          <span className={`text-weiss ${UMRISS}`}>Alle</span>
          <br />
          <span className="text-eis">{anzahlBilder}</span> Bilder
        </h2>
        <div className="col-span-12 flex flex-col items-start gap-8 self-end lg:col-span-4 lg:col-start-9">
          <p className="fliesstext text-weiss">Die Fotos aus allen Projekten zusammen. Du kannst nach Projekt filtern.</p>
          <Magnetisch>
            <TLink to="/bilder/" className="knopf" data-cursor="Öffnen">
              Alle Bilder ansehen <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </TLink>
          </Magnetisch>
        </div>
      </section>
    </>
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

// ---------------------------------------------------------------- Zeile

function Zeile({ projekt: p, aktiv, gedimmt, onAktiv }: { projekt: Projekt; aktiv: boolean; gedimmt: boolean; onAktiv: (an: boolean, zeiger: boolean) => void }) {
  const anzahl = `${p.bilder.length} Bilder`;
  return (
    <li className="border-b border-linie">
      <TLink
        to={p.pfad}
        data-cursor="Öffnen"
        onPointerEnter={(e) => e.pointerType === 'mouse' && onAktiv(true, true)}
        onFocus={(e) => e.currentTarget.matches(':focus-visible') && onAktiv(true, false)}
        onBlur={() => onAktiv(false, false)}
        className={`rand group relative grid grid-cols-[4.75rem_minmax(0,1fr)] gap-x-4 py-5 transition-opacity duration-500 sm:grid-cols-[6rem_minmax(0,1fr)] sm:py-7 lg:grid-cols-12 lg:items-center lg:py-8 ${
          gedimmt ? 'opacity-45' : ''
        }`}
      >
        {/* Hellblaue Füllung, fährt von unten herein */}
        <span
          aria-hidden="true"
          className={`absolute inset-0 origin-bottom bg-eis transition-transform duration-500 ease-[var(--ease-schnitt)] ${aktiv ? 'scale-y-100' : 'scale-y-0'}`}
        />

        {/* Nummer und (nur Touch) kleines Bild */}
        <span className="relative flex flex-col gap-3 lg:col-span-1">
          <span className={`label transition-colors duration-300 ${aktiv ? 'text-schwarz' : 'text-eis'}`}>{p.nummer}</span>
          <span className="block w-full max-w-24 pointer-fine:hidden lg:max-w-16">
            <Bild bild={p.vorschaubild} sizes="96px" verhaeltnis="4 / 5" dekorativ />
          </span>
        </span>

        {/* Titel und Angaben; ab lg verteilen sie sich auf das 12er-Raster */}
        <span className="relative flex min-w-0 flex-col gap-3 lg:contents">
          <span
            className={`display relative block text-[clamp(2.6rem,6.2vw,7.25rem)] transition-[transform,color] duration-500 ease-[var(--ease-raus)] lg:col-span-6 ${
              aktiv ? 'translate-x-3 text-schwarz lg:translate-x-6' : 'text-weiss'
            }`}
          >
            {p.titel}
          </span>
          <span className={`label relative flex flex-wrap gap-x-3 transition-colors duration-300 lg:col-span-2 lg:flex-col ${aktiv ? 'text-schwarz' : 'text-weiss'}`}>
            <span>{p.datum}</span>
            {p.ort && <span className={aktiv ? 'text-grau-dunkel' : 'text-grau'}>{p.ort}</span>}
          </span>
          <span className={`label relative transition-colors duration-300 lg:col-span-2 ${aktiv ? 'text-grau-dunkel' : 'text-grau'}`}>
            {p.kategorie}
            <span className="lg:hidden"> · {anzahl}</span>
          </span>
          <span className={`label relative hidden items-center justify-end gap-2 transition-colors duration-300 lg:col-span-1 lg:flex ${aktiv ? 'text-schwarz' : 'text-weiss'}`}>
            <span className="tabular-nums">{zweistellig(p.bilder.length)}</span>
            <ArrowUpRight
              className={`h-5 w-5 transition-[transform,opacity] duration-300 ${aktiv ? 'translate-x-0 opacity-100' : '-translate-x-2 opacity-0'}`}
              aria-hidden="true"
            />
            <span className="sr-only">Bilder</span>
          </span>
        </span>
      </TLink>
    </li>
  );
}

// ---------------------------------------------------------------- Vorschau am Zeiger

/** Bild, das dem Mauszeiger folgt. Wechsel zwischen Projekten mit clip-path in Bewegungsrichtung. */
function Vorschau({ aktiv }: { aktiv: number | null }) {
  const huelle = useRef<HTMLDivElement>(null);
  const zuletzt = useRef<number | null>(null);
  const ebene = useRef(1);
  const [beschriftung, setBeschriftung] = useState(0);

  // Folgen
  useGSAP(
    () => {
      const el = huelle.current;
      if (!el) return;
      gsap.set(el, { xPercent: -50, yPercent: -50, clipPath: 'inset(100% 0% 0% 0%)' });
      const ruhig = wenigerBewegung();
      const xTo = gsap.quickTo(el, 'x', { duration: ruhig ? 0 : 0.65, ease: 'power3.out' });
      const yTo = gsap.quickTo(el, 'y', { duration: ruhig ? 0 : 0.65, ease: 'power3.out' });
      const schraeg = gsap.quickTo(el, 'skewX', { duration: 0.5, ease: 'power3.out' });
      let altX = 0;
      const bewegen = (e: PointerEvent) => {
        xTo(e.clientX);
        yTo(e.clientY);
        if (!ruhig) schraeg(gsap.utils.clamp(-7, 7, (e.clientX - altX) * -0.35));
        altX = e.clientX;
      };
      const ruhe = () => schraeg(0);
      let t = 0;
      const beiBewegung = (e: PointerEvent) => {
        bewegen(e);
        clearTimeout(t);
        t = window.setTimeout(ruhe, 90);
      };
      window.addEventListener('pointermove', beiBewegung, { passive: true });
      return () => {
        clearTimeout(t);
        window.removeEventListener('pointermove', beiBewegung);
      };
    },
    { scope: huelle },
  );

  // Ein- und Ausblenden, Wechsel zwischen Bildern
  useEffect(() => {
    const el = huelle.current;
    if (!el) return;
    const ruhig = wenigerBewegung();
    const vorher = zuletzt.current;
    zuletzt.current = aktiv;
    if (aktiv === null) {
      gsap.to(el, { clipPath: 'inset(0% 0% 100% 0%)', duration: ruhig ? 0 : 0.45, ease: 'schnitt' });
      return;
    }
    setBeschriftung(aktiv);
    const ziel = el.querySelector<HTMLElement>(`[data-vorschau="${aktiv}"]`);
    if (!ziel) return;
    ebene.current += 1;
    gsap.set(ziel, { zIndex: ebene.current });
    if (vorher === null) {
      gsap.set(ziel, { clipPath: 'inset(0% 0% 0% 0%)' });
      gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: ruhig ? 0 : 0.6, ease: 'schnitt' });
      return;
    }
    // Nach unten: neues Bild kommt von unten, nach oben: von oben
    const von = aktiv > vorher ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)';
    gsap.fromTo(ziel, { clipPath: von }, { clipPath: 'inset(0% 0% 0% 0%)', duration: ruhig ? 0 : 0.55, ease: 'schnitt' });
    const bild = ziel.firstElementChild;
    if (bild && !ruhig) gsap.fromTo(bild, { scale: 1.2 }, { scale: 1, duration: 0.9, ease: 'raus' });
  }, [aktiv]);

  return (
    <div
      ref={huelle}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-40 w-[clamp(15rem,21vw,24rem)]"
      style={{ clipPath: 'inset(100% 0% 0% 0%)' }}
    >
      <div className="relative aspect-[4/5] overflow-hidden border-2 border-schwarz bg-stahl">
        {projekte.map((p, i) => (
          <div key={p.slug} data-vorschau={i} className="absolute inset-0 overflow-hidden" style={{ clipPath: 'inset(100% 0% 0% 0%)' }}>
            <Bild bild={p.vorschaubild} sizes="24vw" verhaeltnis="auto" className="h-full" dekorativ />
          </div>
        ))}
      </div>
      <div className="label flex justify-between bg-schwarz px-2 py-1.5 text-eis">
        <span>
          {projekte[beschriftung].nummer} / {zweistellig(projekte.length)}
        </span>
        <span className="text-weiss">{zweistellig(projekte[beschriftung].bilder.length)} Bilder</span>
      </div>
    </div>
  );
}
