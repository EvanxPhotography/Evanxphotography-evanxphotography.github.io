/* Besucherstatistik mit GoatCounter (Open Source, ohne Cookies), nur mit Zustimmung.
 *
 * Der Hinweis (components/StatistikHinweis.tsx) fragt beim ersten Besuch nach. Die Antwort
 * ("ja" oder "nein") steht im lokalen Speicher des Browsers, sonst wird nichts gespeichert.
 * Erst bei "ja" wird public/goatcounter.js geladen (unveränderte Kopie von
 * https://gc.zgo.at/count.js; die Adresse /count bleibt laut GoatCounter dauerhaft kompatibel).
 * Der Zähler zählt die Seite, auf der er geladen wird, selbst; auf localhost zählt er nicht.
 * Seitenwechsel ohne Neuladen meldet seiteGezeigt().
 * Steht in seiten.json keine Adresse unter "goatcounter", gibt es weder Hinweis noch Zähler. */

import { site, url } from '../data';

type Zaehlung = { path?: string; title?: string; referrer?: string; event?: boolean };

declare global {
  interface Window {
    goatcounter?: { count?: (daten?: Zaehlung) => void };
  }
}

export type Wahl = 'ja' | 'nein';

export const statistikAktiv = Boolean(site.goatcounter);

/** Ereignis, das den Hinweis mit den Einstellungen wieder öffnet */
export const EINSTELLUNGEN_OEFFNEN = 'ew:statistik-einstellungen';

const SCHLUESSEL = 'ew-statistik';
/** Falls der Browser nichts speichern lässt: Wahl gilt dann nur für diesen Besuch */
let gewaehlt: Wahl | null = null;

export function wahlLesen(): Wahl | null {
  try {
    const w = localStorage.getItem(SCHLUESSEL);
    if (w === 'ja' || w === 'nein') return w;
  } catch {
    // Speicher gesperrt
  }
  return gewaehlt;
}

export function wahlSpeichern(w: Wahl) {
  gewaehlt = w;
  try {
    localStorage.setItem(SCHLUESSEL, w);
  } catch {
    // Speicher gesperrt
  }
  if (w === 'ja') zaehlerLaden();
}

/** Beim Start: Zähler laden, wenn früher zugestimmt wurde */
export function statistikStarten() {
  if (wahlLesen() === 'ja') zaehlerLaden();
}

/** Für Fusszeile und Datenschutzerklärung */
export function einstellungenOeffnen() {
  window.dispatchEvent(new Event(EINSTELLUNGEN_OEFFNEN));
}

function zaehlerLaden() {
  if (!site.goatcounter || document.querySelector('script[data-goatcounter]')) return;
  const s = document.createElement('script');
  s.async = true;
  s.src = url('goatcounter.js');
  s.dataset.goatcounter = site.goatcounter;
  document.body.append(s);
}

let letzte: { pfad: string; adresse: string } | null = null;

/** Nach jedem Seitenwechsel aufrufen, wenn Titel und kanonische Adresse schon neu gesetzt sind:
 *  Pfad und Titel liest der Zähler selbst aus der Seite. Als Herkunft gilt wie bei einer
 *  normalen Website die vorherige Seite. Der erste Aufruf merkt sich nur die Seite. */
export function seiteGezeigt(pfad: string) {
  const vorher = letzte;
  letzte = { pfad, adresse: location.href };
  if (!vorher || vorher.pfad === pfad || wahlLesen() !== 'ja') return;
  window.goatcounter?.count?.({ referrer: vorher.adresse });
}
