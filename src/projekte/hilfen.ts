/* Hilfen für Projekte, Projektseiten und "Alle Bilder".
 * Alles hier ist rein rechnerisch (kein window, kein Zufall), damit Server und
 * Browser genau dasselbe HTML erzeugen. Nur mischen() benutzt Zufall und darf
 * deshalb erst nach dem Hydrieren (in einem Effekt) aufgerufen werden. */

import type { Bild } from '../data';

/** Nur Kontur, Farbe des Strichs = Textfarbe (z. B. zusammen mit text-weiss).
 *  Lokal statt .umriss, weil dort color: transparent auch den Strich unsichtbar macht. */
/** Umriss-Schrift (Klasse aus index.css) */
export const UMRISS = 'umriss';

/** 3 → "03" */
export const zweistellig = (n: number) => String(n).padStart(2, '0');

/** Kopie eines Arrays in zufälliger Reihenfolge (Fisher-Yates). Nur im Browser nach dem Hydrieren! */
export function mischen<T>(liste: T[]): T[] {
  const kopie = liste.slice();
  for (let i = kopie.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [kopie[i], kopie[j]] = [kopie[j], kopie[i]];
  }
  return kopie;
}

// ---------------------------------------------------------------- Titelbreite

// Breite der Grossbuchstaben in .display (Archivo 62 %, 900) in em, im Browser gemessen.
// Damit lassen sich riesige Titel ohne JavaScript genau auf die Zeilenbreite einpassen.
const ZEICHEN: Record<string, number> = {
  A: 0.525, B: 0.493, C: 0.508, D: 0.504, E: 0.457, F: 0.397, G: 0.538, H: 0.508, I: 0.258, J: 0.448,
  K: 0.505, L: 0.427, M: 0.7, N: 0.513, O: 0.549, P: 0.48, Q: 0.549, R: 0.504, S: 0.464, T: 0.47,
  U: 0.498, V: 0.485, W: 0.724, X: 0.495, Y: 0.476, Z: 0.47, Ä: 0.525, Ö: 0.549, Ü: 0.498,
  '0': 0.439, '1': 0.366, '2': 0.422, '3': 0.435, '4': 0.43, '5': 0.432, '6': 0.44, '7': 0.391, '8': 0.427, '9': 0.44,
  '-': 0.235, ' ': 0.105, '(': 0.384, ')': 0.384,
};

/** Ungefähre Breite eines Textes in .display, in em (mit kleiner Reserve) */
export const titelBreite = (text: string) => [...text.toUpperCase()].reduce((summe, z) => summe + (ZEICHEN[z] ?? 0.5), 0) * 1.02;

// ---------------------------------------------------------------- Aufnahmedaten

/** Kennzahlen aus den echten EXIF-Werten eines Projekts (nur was vorhanden ist) */
export type Aufnahmedaten = { name: string; wert: string }[];

const zahl = (s: string | null | undefined) => (s ? parseFloat(s.replace(/[^0-9.]/g, '')) : NaN);
const minuten = (s: string) => {
  const [h, m] = s.split(':').map(Number);
  return h * 60 + m;
};

/** Zeitspanne über Mitternacht hinweg richtig erkennen: Beginn ist dort, wo die grösste Lücke endet */
function zeitspanne(zeiten: string[]): string | null {
  const sortiert = [...new Set(zeiten)].sort((a, b) => minuten(a) - minuten(b));
  if (sortiert.length === 0) return null;
  if (sortiert.length === 1) return sortiert[0];
  let groessteLuecke = -1;
  let beginn = 0;
  for (let i = 0; i < sortiert.length; i++) {
    const naechste = sortiert[(i + 1) % sortiert.length];
    const luecke = (minuten(naechste) - minuten(sortiert[i]) + 1440) % 1440;
    if (luecke > groessteLuecke) {
      groessteLuecke = luecke;
      beginn = (i + 1) % sortiert.length;
    }
  }
  const ende = (beginn - 1 + sortiert.length) % sortiert.length;
  return `${sortiert[beginn]}–${sortiert[ende]}`;
}

function spanne(werte: number[], format: (n: number) => string): string | null {
  const gueltig = werte.filter((n) => Number.isFinite(n));
  if (gueltig.length === 0) return null;
  const min = Math.min(...gueltig);
  const max = Math.max(...gueltig);
  return min === max ? format(min) : `${format(min)}–${format(max)}`;
}

export function aufnahmedaten(bilder: Bild[]): Aufnahmedaten {
  const b = bilder.map((x) => x.belichtung).filter((x) => x !== null);
  const daten: Aufnahmedaten = [];
  const zeit = zeitspanne(b.map((x) => x.uhrzeit).filter((x): x is string => !!x));
  if (zeit) daten.push({ name: 'Uhrzeit', wert: zeit });
  const brennweite = spanne(
    b.map((x) => zahl(x.brennweite)),
    (n) => `${n}`,
  );
  if (brennweite) daten.push({ name: 'Brennweite', wert: `${brennweite} mm` });
  const blende = spanne(
    b.map((x) => zahl(x.blende)),
    (n) => `f/${n}`,
  );
  if (blende) daten.push({ name: 'Blende', wert: blende });
  const iso = spanne(
    b.map((x) => zahl(x.iso)),
    (n) => `${n}`,
  );
  if (iso) daten.push({ name: 'ISO', wert: iso });
  const hoch = bilder.filter((x) => x.hoch).length;
  daten.push({ name: 'Format', wert: `${zweistellig(hoch)} hoch / ${zweistellig(bilder.length - hoch)} quer` });
  return daten;
}

// ---------------------------------------------------------------- Galerie-Layout

/** Ein Bild in der Galerie: Position im 12er-Raster für Handy (mobil) und ab 768px (gross) */
export type Kachel = { index: number; mobil: string; gross: string; sizes: string };
export type Reihe = { art: string; kacheln: Kachel[] };

// Vorlagen. Spalten: col-start/col-span; Versatz nach unten mit margin-top.
// Klassen stehen hier ausgeschrieben, damit Tailwind sie findet.
const SIZES = {
  voll: '100vw',
  q8: '(min-width: 768px) 66vw, 100vw',
  q7: '(min-width: 768px) 58vw, 100vw',
  q5: '(min-width: 768px) 42vw, 100vw',
  h5: '(min-width: 768px) 42vw, 58vw',
  h4: '(min-width: 768px) 33vw, 50vw',
};

/**
 * Baut aus den Bildformaten (hoch/quer) abwechslungsreiche Reihen.
 * Rein aus Reihenfolge und Format berechnet: gleiche Daten ergeben immer dasselbe Layout.
 */
export function galerieReihen(bilder: Bild[]): Reihe[] {
  const reihen: Reihe[] = [];
  const f = bilder.map((b) => (b.hoch ? 'H' : 'Q'));
  let i = 0;
  let r = 0;
  const k = (index: number, mobil: string, gross: string, sizes: string): Kachel => ({ index, mobil, gross, sizes });

  while (i < f.length) {
    const a = f[i];
    const b = f[i + 1];
    const c = f[i + 2];
    const gespiegelt = r % 2 === 1;

    if (a === 'H' && b === 'H' && c === 'H' && r % 3 !== 1) {
      // Drei Hochformate, das mittlere tiefer gesetzt
      reihen.push({
        art: 'hhh',
        kacheln: [
          k(i, 'col-span-7', 'md:col-span-4', SIZES.h4),
          k(i + 1, 'col-span-5 mt-[38%]', 'md:col-span-4 md:mt-[18%]', SIZES.h4),
          k(i + 2, 'col-span-7 col-start-4', 'md:col-span-4 md:col-start-auto md:mt-0', SIZES.h4),
        ],
      });
      i += 3;
    } else if (a === 'H' && b === 'H') {
      // Zwei Hochformate mit Höhenversatz, verschieden breit
      reihen.push({
        art: 'hh',
        kacheln: gespiegelt
          ? [
              k(i, 'col-span-6 mt-[24%]', 'md:col-span-4 md:col-start-2 md:mt-[22%]', SIZES.h4),
              k(i + 1, 'col-span-6', 'md:col-span-5 md:col-start-7 md:mt-0', SIZES.h5),
            ]
          : [
              k(i, 'col-span-6', 'md:col-span-5', SIZES.h5),
              k(i + 1, 'col-span-6 mt-[24%]', 'md:col-span-4 md:col-start-8 md:mt-[26%]', SIZES.h4),
            ],
      });
      i += 2;
    } else if (a === 'Q' && b === 'H') {
      // Querformat über 8 Spalten, Hochformat über 4 versetzt
      reihen.push({
        art: 'qh',
        kacheln: gespiegelt
          ? [
              k(i, 'col-span-12', 'md:col-span-8 md:col-start-5 md:row-start-1', SIZES.q8),
              k(i + 1, 'col-span-7 col-start-6', 'md:col-span-3 md:col-start-1 md:row-start-1 md:mt-[45%]', SIZES.h4),
            ]
          : [
              k(i, 'col-span-12', 'md:col-span-8', SIZES.q8),
              k(i + 1, 'col-span-7', 'md:col-span-4 md:mt-[30%]', SIZES.h4),
            ],
      });
      i += 2;
    } else if (a === 'H' && b === 'Q') {
      reihen.push({
        art: 'hq',
        kacheln: gespiegelt
          ? [
              k(i, 'col-span-7 col-start-6', 'md:col-span-4 md:col-start-9 md:row-start-1 md:mt-[20%]', SIZES.h4),
              k(i + 1, 'col-span-12', 'md:col-span-7 md:col-start-1 md:row-start-1', SIZES.q7),
            ]
          : [
              k(i, 'col-span-7', 'md:col-span-4 md:mt-0', SIZES.h4),
              k(i + 1, 'col-span-12', 'md:col-span-7 md:col-start-6 md:mt-[24%]', SIZES.q7),
            ],
      });
      i += 2;
    } else if (a === 'Q' && b === 'Q' && r % 3 !== 0) {
      // Zwei Querformate, verschieden gross und versetzt
      reihen.push({
        art: 'qq',
        kacheln: gespiegelt
          ? [
              k(i, 'col-span-9', 'md:col-span-5 md:mt-[16%]', SIZES.q5),
              k(i + 1, 'col-span-12', 'md:col-span-7', SIZES.q7),
            ]
          : [
              k(i, 'col-span-12', 'md:col-span-7', SIZES.q7),
              k(i + 1, 'col-span-9 col-start-4', 'md:col-span-5 md:col-start-auto md:mt-[22%]', SIZES.q5),
            ],
      });
      i += 2;
    } else if (a === 'Q') {
      // Querformat allein: volle Breite oder eingerückt
      reihen.push({
        art: 'q',
        kacheln: [
          r % 4 === 0
            ? k(i, 'col-span-12', 'md:col-span-12', SIZES.voll)
            : k(i, 'col-span-12', 'md:col-span-9 md:col-start-3', SIZES.q8),
        ],
      });
      i += 1;
    } else {
      // Hochformat allein
      reihen.push({
        art: 'h',
        kacheln: [
          gespiegelt
            ? k(i, 'col-span-8 col-start-3', 'md:col-span-5 md:col-start-2', SIZES.h5)
            : k(i, 'col-span-8 col-start-5', 'md:col-span-5 md:col-start-7', SIZES.h5),
        ],
      });
      i += 1;
    }
    r++;
  }
  return reihen;
}
