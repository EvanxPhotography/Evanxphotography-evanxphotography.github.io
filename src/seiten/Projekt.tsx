/* /projekte/:slug/ – ein Projekt
 * Aufbau: Kopf (Nummer, riesiger Titel, Datenblatt) → Titelbild randlos →
 * Bericht mit echten Aufnahmedaten → Galerie im Editorial-Layout (Lightbox) →
 * Nächstes / Vorheriges Projekt. */

import { useParams } from 'react-router';
import { ArrowLeft, ArrowRight, ArrowUpRight, Plus } from 'lucide-react';
import { projekte, projektVon, type Projekt as ProjektDaten } from '../data';
import Bild, { Belichtung } from '../components/Bild';
import { TLink } from '../components/Uebergang';
import { Reveal, Maske, Parallax } from '../components/bewegt';
import { Abschnittskopf } from '../components/Teile';
import Lightbox, { useLightbox } from '../projekte/Lightbox';
import { galerieReihen, aufnahmedaten, zweistellig, titelBreite, UMRISS } from '../projekte/hilfen';
import NichtGefunden from './NichtGefunden';

export default function Projekt() {
  const { slug } = useParams();
  const projekt = projektVon(slug);
  if (!projekt) return <NichtGefunden />;
  // key: beim Wechsel zu einem anderen Projekt alles neu aufbauen (Animationen, Lightbox)
  return <ProjektSeite key={projekt.slug} projekt={projekt} />;
}

function ProjektSeite({ projekt: p }: { projekt: ProjektDaten }) {
  const lb = useLightbox();
  const pos = projekte.indexOf(p);
  const anzahl = projekte.length;
  const naechstes = projekte[(pos + 1) % anzahl];
  const vorheriges = projekte[(pos - 1 + anzahl) % anzahl];
  const reihen = galerieReihen(p.bilder);
  const daten = aufnahmedaten(p.bilder);
  const titel = titelZeilen(p.titel);

  return (
    <>
      {/* ------------------------------------------------------------ Kopf */}
      <section className="raster-linien relative pt-32 sm:pt-40">
        <div className="rand">
          <div className="flex items-start justify-between gap-6">
            <nav aria-label="Brotkrumen" className="label text-grau">
              <ol className="flex flex-wrap items-center gap-2">
                <li>
                  <TLink to="/projekte/" className="text-weiss underline decoration-1 underline-offset-4 hover:text-eis">
                    Projekte
                  </TLink>
                </li>
                <li aria-hidden="true">/</li>
                <li aria-current="page">{p.titel}</li>
              </ol>
            </nav>
            <p className="display shrink-0 text-[clamp(1.75rem,3.4vw,3.25rem)] tabular-nums" aria-label={`Projekt ${pos + 1} von ${anzahl}`}>
              <span className="text-eis">{p.nummer}</span>
              <span className="text-grau"> / {zweistellig(anzahl)}</span>
            </p>
          </div>

          {/* Titel: ein Wort pro Zeile, jede zweite eingerückt und hellblau.
              Die Grösse passt das längste Wort genau in die Breite. */}
          <div className="[container-type:inline-size]">
            <Reveal
              as="h1"
              art="zeichen"
              sofort
              className="display mt-8 leading-[0.8] sm:mt-6"
              style={{ fontSize: `min(calc(100cqw / ${titel.breite}), 16rem)` }}
            >
              {titel.zeilen.map((z, i) => (
                <span key={i}>
                  {i > 0 && ' '}
                  <span className={`block whitespace-nowrap ${i % 2 === 1 ? 'text-eis' : 'text-weiss'}`} style={z.einzug ? { paddingLeft: `${z.einzug}em` } : undefined}>
                    {z.wort}
                  </span>
                </span>
              ))}
            </Reveal>
          </div>
        </div>

        {/* Datenblatt */}
        <div className="rand mt-10 grid grid-cols-12 gap-x-4 gap-y-8 pb-12 sm:mt-14 sm:pb-16">
          <p className="col-span-12 text-[length:var(--text-lead)] leading-[1.25] [font-stretch:92%] md:col-span-6 lg:col-span-5">{p.kurztext}</p>
          <dl className="label col-span-12 grid grid-cols-2 self-end border-t border-weiss md:col-span-6 md:col-start-7 lg:col-span-6 lg:col-start-7 lg:grid-cols-4">
            <Feld name="Datum" wert={p.datum} />
            {p.ort && <Feld name="Ort" wert={p.ort} />}
            <Feld name="Kategorie" wert={p.kategorie} breit={!p.ort} />
            <Feld name="Bilder" wert={zweistellig(p.bilder.length)} />
          </dl>
        </div>
      </section>

      {/* ------------------------------------------------------------ Titelbild */}
      <figure className="relative">
        <Maske sofort className="h-[62svh] min-h-[22rem] md:h-[92svh] md:min-h-[34rem]">
          <Parallax staerke={7} className="h-full" innenClassName="relative -top-[9%] h-[118%]">
            <Bild bild={p.titelbild} sizes="100vw" eager verhaeltnis="auto" className="h-full" />
          </Parallax>
        </Maske>
        <figcaption className="rand label flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-linie py-3 text-grau">
          <span>
            <span className="text-eis">Abb. 00</span> Titelbild
          </span>
          <Belichtung bild={p.titelbild} />
        </figcaption>
      </figure>

      {/* ------------------------------------------------------------ Bericht */}
      <section aria-labelledby="bericht" className="rand grid grid-cols-12 gap-x-4 gap-y-12 pt-20 pb-20 sm:pt-28 sm:pb-28">
        <div className="col-span-12 lg:col-span-4">
          <h2 id="bericht" className="sr-only">
            Bericht
          </h2>
          <Abschnittskopf nummer="01" titel="Bericht" />
          {/* Startnummer des Projekts als grosse Kontur */}
          <p aria-hidden="true" className={`display mt-10 hidden text-[clamp(8rem,17vw,17rem)] text-weiss/60 lg:block ${UMRISS}`}>
            {p.nummer}
          </p>
        </div>
        <div className="col-span-12 md:col-span-10 lg:col-span-7 lg:col-start-6">
          <div className="fliesstext max-w-[40ch] text-[length:var(--text-lead)] leading-[1.35] [font-stretch:95%]">
            {p.story.map((absatz, i) => (
              <p key={i}>{absatz}</p>
            ))}
          </div>

          {/* Echte Werte aus den EXIF-Daten der Bilder */}
          <div className="mt-14 sm:mt-20">
            <h3 className="label flex items-center gap-3 text-grau">
              <span className="h-2 w-2 bg-eis" aria-hidden="true" />
              Aufnahmedaten aus {p.bilder.length} Bildern
            </h3>
            <dl className="label mt-4 grid grid-cols-2 border-t border-linie sm:grid-cols-3">
              {daten.map((d) => (
                <div key={d.name} className="border-b border-linie py-3 pr-3">
                  <dt className="text-grau">{d.name}</dt>
                  <dd className="mt-1 text-[0.95rem] text-weiss tabular-nums">{d.wert}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ Galerie */}
      <section aria-labelledby="galerie" className="pb-24 sm:pb-40">
        <div className="rand">
          <Abschnittskopf nummer="02" titel="Galerie" />
          <h2 id="galerie" className="display mt-8 flex items-start gap-3 text-[length:var(--text-display)]">
            Bilder
            <span className="text-[0.4em] text-eis tabular-nums" aria-hidden="true">
              ({zweistellig(p.bilder.length)})
            </span>
          </h2>
        </div>

        <div className="rand mt-12 space-y-12 sm:mt-20 md:space-y-28">
          {reihen.map((reihe, r) => (
            <div key={r} className="grid grid-cols-12 items-start gap-x-3 gap-y-10 md:gap-x-6">
              {reihe.kacheln.map((k) => {
                const b = p.bilder[k.index];
                const nr = k.index + 1;
                return (
                  <figure key={b.key} className={`${k.mobil} ${k.gross} relative m-0`}>
                    <button
                      type="button"
                      onClick={(e) => lb.oeffnen(k.index, e.currentTarget)}
                      aria-label={`Bild ${nr} von ${p.bilder.length} vergrössern: ${b.alt}`}
                      aria-haspopup="dialog"
                      data-cursor="Ansehen"
                      className="group relative block w-full text-left"
                    >
                      <Maske>
                        <Bild
                          bild={b}
                          sizes={k.sizes}
                          imgClassName="transition-[opacity,transform] duration-700 ease-[var(--ease-raus)] group-hover:scale-[1.035]"
                        />
                      </Maske>
                      {/* harte Kante und Plus beim Darüberfahren oder Fokus */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 border-2 border-eis opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute top-0 right-0 grid h-9 w-9 place-items-center bg-eis text-schwarz opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
                      >
                        <Plus className="h-5 w-5" strokeWidth={2.25} />
                      </span>
                    </button>
                    <figcaption className="mt-2.5 flex items-start gap-3 text-grau">
                      <span className="label text-eis tabular-nums">{zweistellig(nr)}</span>
                      <Belichtung bild={b} className="min-w-0" />
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------------ Weiter */}
      <section aria-labelledby="weiter" className="border-t border-weiss">
        <h2 id="weiter" className="sr-only">
          Weitere Projekte
        </h2>
        <NaechstesProjekt projekt={naechstes} />
        <div className="grid border-t border-linie md:grid-cols-2">
          <TLink
            to={vorheriges.pfad}
            data-cursor="Öffnen"
            className="rand group relative flex items-center gap-5 overflow-hidden border-b border-linie py-7 md:border-r md:border-b-0 md:py-10"
          >
            <Fuellung />
            <ArrowLeft className="relative h-7 w-7 shrink-0 text-eis transition-[transform,color] duration-300 group-hover:-translate-x-1 group-hover:text-schwarz" aria-hidden="true" />
            <span className="relative min-w-0">
              <span className="label block text-grau transition-colors duration-300 group-hover:text-grau-dunkel">Vorheriges Projekt · {vorheriges.nummer}</span>
              <span className="display-breit mt-1 block truncate text-[clamp(1.4rem,2.6vw,2.4rem)] transition-colors duration-300 group-hover:text-schwarz">
                {vorheriges.titel}
              </span>
            </span>
          </TLink>
          <TLink
            to="/projekte/"
            data-cursor="Öffnen"
            className="rand group relative flex items-center justify-between gap-5 overflow-hidden py-7 md:py-10"
          >
            <Fuellung />
            <span className="relative">
              <span className="label block text-grau transition-colors duration-300 group-hover:text-grau-dunkel">Übersicht · {zweistellig(anzahl)} Projekte</span>
              <span className="display-breit mt-1 block text-[clamp(1.4rem,2.6vw,2.4rem)] transition-colors duration-300 group-hover:text-schwarz">Alle Projekte</span>
            </span>
            <ArrowRight className="relative h-7 w-7 shrink-0 text-eis transition-[transform,color] duration-300 group-hover:translate-x-1 group-hover:text-schwarz" aria-hidden="true" />
          </TLink>
        </div>
      </section>

      <Lightbox bilder={p.bilder} titel={`${p.nummer} ${p.titel}`} {...lb.props} />
    </>
  );
}

/** Titel in Zeilen (ein Wort pro Zeile) mit Einzug und der Breite der längsten Zeile in em */
function titelZeilen(titel: string) {
  const zeilen = titel.split(' ').map((wort, i) => ({ wort, einzug: i % 2 === 1 ? (wort.length <= 7 ? 1 : 0.5) : 0 }));
  const breite = Math.max(...zeilen.map((z) => z.einzug + titelBreite(z.wort)));
  return { zeilen, breite: breite.toFixed(3) };
}

/** Ein Feld im Datenblatt */
function Feld({ name, wert, breit = false }: { name: string; wert: string; breit?: boolean }) {
  return (
    <div className={`border-b border-linie py-3 pr-3 ${breit ? 'lg:col-span-2' : ''}`}>
      <dt className="text-grau">{name}</dt>
      <dd className="mt-1 text-weiss">{wert}</dd>
    </div>
  );
}

/** Hellblaue Fläche, die beim Darüberfahren von unten hochfährt */
function Fuellung() {
  return (
    <span
      aria-hidden="true"
      className="absolute inset-0 origin-bottom scale-y-0 bg-eis transition-transform duration-500 ease-[var(--ease-schnitt)] group-hover:scale-y-100 group-focus-visible:scale-y-100"
    />
  );
}

/** Grosser Block "Nächstes Projekt": Bild öffnet sich beim Darüberfahren ganz */
function NaechstesProjekt({ projekt: n }: { projekt: ProjektDaten }) {
  return (
    <TLink to={n.pfad} data-cursor="Öffnen" className="rand group relative grid grid-cols-12 gap-x-4 gap-y-8 overflow-hidden pt-12 pb-14 sm:pt-16 sm:pb-20">
      <span className="label col-span-12 flex items-center gap-4 text-weiss">
        <span className="text-eis">Nächstes Projekt</span>
        <span className="h-px flex-1 bg-linie" aria-hidden="true" />
        <span className="text-grau">
          {n.nummer} / {zweistellig(projekte.length)}
        </span>
      </span>

      <span className="relative col-span-12 flex flex-col justify-between gap-8 md:col-span-6 md:row-start-2 lg:col-span-7">
        <span className="display block text-[clamp(3.2rem,9.5vw,10rem)] transition-[color,transform] duration-500 ease-[var(--ease-raus)] group-hover:translate-x-3 group-hover:text-eis">
          {n.titel}
        </span>
        <span className="label flex flex-wrap gap-x-4 gap-y-1 text-grau">
          <span className="text-weiss">{n.datum}</span>
          {n.ort && <span>{n.ort}</span>}
          <span>{n.bilder.length} Bilder</span>
        </span>
      </span>

      <span className="relative col-span-12 block md:col-span-6 md:row-start-2 lg:col-span-5">
        <span className="block overflow-hidden transition-[clip-path] duration-700 ease-[var(--ease-schnitt)] [clip-path:inset(0_0_0_0)] md:[clip-path:inset(10%_12%_10%_12%)] md:group-hover:[clip-path:inset(0_0_0_0)] md:group-focus-visible:[clip-path:inset(0_0_0_0)]">
          <Bild
            bild={n.titelbild}
            sizes="(min-width: 768px) 45vw, 100vw"
            verhaeltnis="4 / 3"
            dekorativ
            imgClassName="transition-[opacity,transform] duration-700 ease-[var(--ease-raus)] scale-[1.12] group-hover:scale-100"
          />
        </span>
        <span className="label absolute right-0 bottom-0 flex items-center gap-2 bg-eis px-3 py-2 text-schwarz">
          Öffnen <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </span>
      </span>
    </TLink>
  );
}
