/* Vorladen: Die Ladeanimation wartet, bis die Seite wirklich bereit ist.
 *
 * - Schriften, die Bilder der Einstiegsseite (bis MAX_BILDER) und alles, was Komponenten
 *   mit ladenAnmelden() melden (z. B. die 3D-Blende auf der Startseite)
 * - Danach lädt restLaden() die übrigen Bilder der aktuellen Seite still im Hintergrund,
 *   ausser im Datensparmodus oder bei sehr langsamer Verbindung
 * - Beim Seitenwechsel wartet der Vorhang kurz auf die oberen Bilder der neuen Seite
 *   (obereBilderBereit) */

import { imBrowser } from './bewegung';

/** So viele Bilder wartet die Ladeanimation höchstens ab (die Seite "Alle Bilder" hat 142) */
export const MAX_BILDER = 36;

export const laedt = () => imBrowser && document.documentElement.classList.contains('ladet');

// ---------------------------------------------------------------- Angemeldete Aufgaben

type Aufgabe = { versprechen: Promise<unknown>; gewicht: number };
const aufgaben: Aufgabe[] = [];

/** Etwas, worauf die Ladeanimation warten soll. gewicht: Anteil am Zähler im Vergleich zu einem Bild (1).
 *  Gibt eine Funktion zum Abmelden zurück: in der Aufräumfunktion des Effekts aufrufen, sonst
 *  wartet die Ladeanimation im Entwicklungsmodus (React startet Effekte dort doppelt) auf eine
 *  Aufgabe, die nie fertig wird. */
export function ladenAnmelden(versprechen: Promise<unknown>, gewicht = 1): () => void {
  if (!laedt()) return () => {};
  const aufgabe = { versprechen: versprechen.catch(() => {}), gewicht };
  aufgaben.push(aufgabe);
  return () => {
    const i = aufgaben.indexOf(aufgabe);
    if (i >= 0) aufgaben.splice(i, 1);
  };
}

export const angemeldet = () => aufgaben.slice();

// ---------------------------------------------------------------- Bilder

/** Wartet, bis ein Bild geladen (oder fehlgeschlagen) und dekodiert ist. Lädt es dafür sofort. */
export function bildBereit(img: HTMLImageElement, hoechstens = 15000): Promise<void> {
  if (img.loading === 'lazy') img.loading = 'eager';
  const dekodieren = () => (img.naturalWidth ? img.decode().catch(() => {}) : undefined);
  if (img.complete) return Promise.resolve(dekodieren());
  return new Promise<void>((fertig) => {
    const uhr = window.setTimeout(ende, hoechstens);
    function ende() {
      window.clearTimeout(uhr);
      img.removeEventListener('load', ende);
      img.removeEventListener('error', ende);
      fertig();
    }
    img.addEventListener('load', ende);
    img.addEventListener('error', ende);
  }).then(dekodieren);
}

/** Bilder, auf die die Ladeanimation wartet: zuerst der Inhalt von oben nach unten,
 *  dazu die Menübilder (nur ab Desktop-Breite sichtbar). */
export function einstiegsBilder(): HTMLImageElement[] {
  const inhalt = [...document.querySelectorAll<HTMLImageElement>('#inhalt img')].slice(0, MAX_BILDER);
  const menue = matchMedia('(min-width: 1024px)').matches ? [...document.querySelectorAll<HTMLImageElement>('#menue img')] : [];
  return [...inhalt, ...menue];
}

/** Nach einem Seitenwechsel: wartet auf die Bilder im ersten Bildschirm, höchstens `hoechstens` ms.
 *  onFortschritt bekommt den Anteil 0 … 1 der fertigen Bilder. */
export function obereBilderBereit(hoechstens = 1500, onFortschritt?: (anteil: number) => void): Promise<void> {
  const grenze = window.innerHeight * 1.1;
  const oben = [...document.querySelectorAll<HTMLImageElement>('#inhalt img')].filter((img) => {
    const r = img.getBoundingClientRect();
    return r.bottom > 0 && r.top < grenze && r.width > 0;
  });
  let fertig = 0;
  if (!oben.length) onFortschritt?.(1);
  // Rückgabewert von onFortschritt bewusst verwerfen: Ein GSAP-Tween ist "thenable" und würde
  // sonst abgewartet (und ein überschriebener Tween wird nie fertig)
  const alle = Promise.all(
    oben.map((img) =>
      bildBereit(img, hoechstens).then(() => {
        onFortschritt?.(++fertig / oben.length);
      }),
    ),
  ).then(() => {});
  return Promise.race([alle, new Promise<void>((r) => window.setTimeout(r, hoechstens))]);
}

// ---------------------------------------------------------------- Hintergrund

let lauf = 0;

/** Lädt die restlichen Bilder der aktuellen Seite nacheinander (je 3 gleichzeitig).
 *  Ein neuer Aufruf (z. B. nach einem Seitenwechsel) bricht den alten ab. */
export function restLaden() {
  const meiner = ++lauf;
  const verbindung = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (verbindung?.saveData || /2g/.test(verbindung?.effectiveType ?? '')) return;

  const starten = () => {
    if (meiner !== lauf) return;
    const offen = [...document.querySelectorAll<HTMLImageElement>('#inhalt img[loading="lazy"]')].filter((img) => !img.complete);
    let i = 0;
    const naechstes = (): Promise<void> | void => {
      if (meiner !== lauf || i >= offen.length) return;
      const img = offen[i++];
      if (!img.isConnected) return naechstes();
      return bildBereit(img).then(naechstes);
    };
    for (let k = 0; k < 3; k++) naechstes();
  };
  // erst wenn der Browser Luft hat, damit Animationen nicht ruckeln
  const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
  window.setTimeout(() => (w.requestIdleCallback ? w.requestIdleCallback(starten, { timeout: 2000 }) : starten()), 600);
}
