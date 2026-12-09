/* 03 / Auswahl: die Lieblingsbilder in einem asymmetrischen Raster.
 * Jeder Rahmen hat das Format seines Bildes, abgeschnitten wird nichts.
 * Je zwei Bilder bilden eine Zeile. Breite und Lage hängen davon ab, ob die beiden quer oder hoch sind,
 * und das kürzere der beiden rutscht etwas nach unten, damit keine grossen Lücken entstehen.
 * Bleibt am Schluss ein Bild allein, steht es in der Mitte.
 * Beim Scrollen öffnen sich die Bilder (clip-path) und wandern unterschiedlich schnell.
 * Die Projektzeile unter dem Bild ist der Link; seine Fläche deckt das ganze Bild ab. */

import { useRef, type CSSProperties } from 'react';
import { ArrowUpRight } from 'lucide-react';
import Bild, { Belichtung } from '../components/Bild';
import { Abschnittskopf } from '../components/Teile';
import { TLink } from '../components/Uebergang';
import { favoriten, alleBilder, type Bild as BildDaten, type Projekt } from '../data';
import { gsap, useGSAP } from '../lib/bewegung';

/** Lage im 12er-Raster ab md: Klassen und Anzahl Spalten */
type Lage = { klasse: string; spalten: number };

// Lage der beiden Bilder einer Zeile, je nach Format (Q = quer, H = hoch)
const ZEILEN: Record<string, [Lage, Lage]> = {
  QH: [{ klasse: 'md:col-span-7 md:col-start-1', spalten: 7 }, { klasse: 'md:col-span-4 md:col-start-9', spalten: 4 }],
  HQ: [{ klasse: 'md:col-span-4 md:col-start-2', spalten: 4 }, { klasse: 'md:col-span-6 md:col-start-7', spalten: 6 }],
  HH: [{ klasse: 'md:col-span-4 md:col-start-2', spalten: 4 }, { klasse: 'md:col-span-4 md:col-start-8', spalten: 4 }],
  QQ: [{ klasse: 'md:col-span-7 md:col-start-1', spalten: 7 }, { klasse: 'md:col-span-4 md:col-start-9', spalten: 4 }],
};
// Zwei Querformate: in jeder zweiten Zeile steht das grosse Bild rechts
const QQ_GESPIEGELT: [Lage, Lage] = [{ klasse: 'md:col-span-4 md:col-start-1', spalten: 4 }, { klasse: 'md:col-span-7 md:col-start-6', spalten: 7 }];
// Einzelnes Bild in der letzten Zeile
const EINZELN: Record<'Q' | 'H', Lage> = {
  Q: { klasse: 'md:col-span-8 md:col-start-3', spalten: 8 },
  H: { klasse: 'md:col-span-4 md:col-start-5', spalten: 4 },
};
// Wie stark die Figuren der Reihe nach beim Scrollen wandern. Alle Werte ≤ 0: Die Bilder steigen
// verschieden schnell, aber keines sinkt auf das Bild darunter.
const TEMPI = [0, -9, -3, -7, -5, -8];

/** Ungefähre Breite von n Spalten in vw (das Raster ist fast so breit wie das Fenster) */
const breiteVw = (spalten: number) => spalten * 7.9 - 1.1;

type Figur = {
  bild: BildDaten;
  projekt?: Projekt;
  /** Klassen für Breite und Lage (Handy und ab md) */
  klasse: string;
  /** Versatz nach unten ab md, in Prozent der eigenen Breite */
  versatz: number;
  sizes: string;
  tempo: number;
};

/** Ordnet die Bilder paarweise im Raster an */
function anordnen(bilder: BildDaten[]): Figur[] {
  const figuren: Figur[] = [];
  let hochformate = 0;
  for (let i = 0; i < bilder.length; i += 2) {
    const zeile = bilder.slice(i, i + 2);
    const formate = zeile.map((b) => (b.hoch ? 'H' : 'Q')).join('');
    const lagen: Lage[] =
      zeile.length === 1 ? [EINZELN[formate as 'Q' | 'H']] : formate === 'QQ' && (i / 2) % 2 === 1 ? QQ_GESPIEGELT : ZEILEN[formate];

    // Höhen in vw; das kürzere Bild wird um 60 % des Unterschieds nach unten gesetzt,
    // bei fast gleicher Höhe das rechte um 8 vw
    const hoehen = zeile.map((b, j) => (breiteVw(lagen[j].spalten) * b.hoehe) / b.breite);
    const versatzVw = [0, 0];
    if (zeile.length === 2) {
      const unterschied = hoehen[1] - hoehen[0];
      if (Math.abs(unterschied) < 6) versatzVw[1] = 8;
      else if (unterschied > 0) versatzVw[0] = unterschied * 0.6;
      else versatzVw[1] = -unterschied * 0.6;
    }

    zeile.forEach((bild, j) => {
      const lage = lagen[j];
      // Handy: Querformate über die ganze Breite, Hochformate etwas schmaler und abwechselnd rechts und links
      const handy = bild.hoch ? (hochformate++ % 2 === 0 ? 'col-span-10 col-start-3' : 'col-span-10 col-start-1') : 'col-span-12';
      figuren.push({
        bild,
        projekt: alleBilder.find((a) => a.key === bild.key)?.projekt,
        klasse: `${handy} ${lage.klasse}`,
        versatz: (versatzVw[j] / breiteVw(lage.spalten)) * 100,
        sizes: `(min-width: 768px) ${Math.ceil(breiteVw(lage.spalten))}vw, 100vw`,
        tempo: TEMPI[(i + j) % TEMPI.length],
      });
    });
  }
  return figuren;
}

const FIGUREN = anordnen(favoriten);

export default function Auswahl() {
  const huelle = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = huelle.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add({ breit: '(min-width: 768px)', ruhig: '(prefers-reduced-motion: reduce)' }, (ctx) => {
        const { breit, ruhig } = ctx.conditions as { breit: boolean; ruhig: boolean };
        if (ruhig) return;
        gsap.utils.toArray<HTMLElement>('[data-figur]', el).forEach((f) => {
          const rahmen = f.querySelector<HTMLElement>('[data-rahmen]');
          const innen = f.querySelector<HTMLElement>('[data-innen]');
          if (!rahmen || !innen) return;
          // Öffnen von unten, Bild skaliert zurück
          gsap
            .timeline({ scrollTrigger: { trigger: rahmen, start: 'top 88%', once: true } })
            .fromTo(rahmen, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'schnitt' })
            .fromTo(innen, { scale: 1.22 }, { scale: 1, duration: 1.7, ease: 'raus' }, 0);
          // Ganze Figur wandert unterschiedlich schnell (nur breit)
          const tempo = Number(f.dataset.tempo || 0);
          if (breit && tempo) {
            gsap.fromTo(
              f,
              { y: () => -tempo * innerHeight * 0.012 },
              { y: () => tempo * innerHeight * 0.012, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } },
            );
          }
        });
      });
    },
    { scope: huelle },
  );

  return (
    <section ref={huelle} aria-labelledby="auswahl-titel" className="raster-linien relative overflow-hidden bg-schwarz pt-[clamp(5rem,10vw,10rem)] pb-[clamp(5rem,9vw,9rem)]">
      <div className="rand">
        <div aria-hidden="true">
          <Abschnittskopf nummer="03" titel="Auswahl" />
        </div>
        <h2 id="auswahl-titel" className="display mt-[clamp(2rem,5vw,5rem)] text-[length:var(--text-giga)]">
          Lieblings&shy;bilder
        </h2>

        <div className="mt-[clamp(3rem,7vw,7rem)] grid grid-cols-12 items-start gap-x-4 gap-y-16 md:gap-y-[6vw]">
          {FIGUREN.map(({ bild, projekt, klasse, versatz, sizes, tempo }, i) => (
            <figure
              key={bild.key}
              data-figur=""
              data-tempo={tempo}
              className={`group relative isolate ${klasse} md:mt-[var(--versatz)]`}
              style={{ '--versatz': `${versatz.toFixed(2)}%` } as CSSProperties}
            >
              <div data-rahmen="" className="relative overflow-hidden" style={{ aspectRatio: `${bild.breite} / ${bild.hoehe}` }}>
                <div data-innen="" className="absolute inset-0">
                  <div className="absolute inset-0 transition-transform duration-700 ease-[var(--ease-raus)] group-hover:scale-[1.04]">
                    <Bild bild={bild} sizes={sizes} className="h-full w-full" />
                  </div>
                </div>
                {/* harte hellblaue Kante beim Hover */}
                <span className="absolute inset-x-0 bottom-0 h-1.5 origin-left scale-x-0 bg-eis transition-transform duration-500 ease-[var(--ease-schnitt)] group-hover:scale-x-100" aria-hidden="true" />
              </div>
              <figcaption className="mt-3">
                <div className="flex items-center gap-4">
                  <span className="label text-eis tabular-nums" aria-hidden="true">
                    03.{i + 1}
                  </span>
                  <span className="h-px flex-1 bg-linie" aria-hidden="true" />
                  {projekt && (
                    <TLink to={projekt.pfad} data-cursor="Ansehen" className="label flex items-center gap-1.5 text-weiss after:absolute after:inset-0 after:z-10 hover:text-eis">
                      <span className="sr-only">Projekt </span>
                      {projekt.titel}
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </TLink>
                  )}
                </div>
                <Belichtung bild={bild} className="mt-1.5 block text-grau" />
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
