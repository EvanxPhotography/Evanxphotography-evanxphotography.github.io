/* Besucherstatistik mit GoatCounter (ohne Cookies, siehe Datenschutzerklärung).
 *
 * public/goatcounter.js wird beim Build in jede Seite eingebunden (scripts/prerender.mjs)
 * und zählt den ersten Aufruf selbst. Danach wechselt die Website die Seiten ohne Neuladen;
 * diese Wechsel meldet seiteGezeigt(). Fehlt der Zähler (npm run dev, Werbeblocker,
 * keine Adresse in seiten.json), passiert nichts. */

type Zaehlung = { path?: string; title?: string; referrer?: string; event?: boolean };

declare global {
  interface Window {
    goatcounter?: { count?: (daten?: Zaehlung) => void };
  }
}

let letzte: { pfad: string; adresse: string } | null = null;

/** Nach jedem Seitenwechsel aufrufen, wenn Titel und kanonische Adresse schon neu gesetzt sind:
 *  Pfad und Titel liest der Zähler selbst aus der Seite. Als Herkunft gilt wie bei einer
 *  normalen Website die vorherige Seite. Der erste Aufruf merkt sich nur die Seite. */
export function seiteGezeigt(pfad: string) {
  const vorher = letzte;
  letzte = { pfad, adresse: location.href };
  if (!vorher || vorher.pfad === pfad) return;
  window.goatcounter?.count?.({ referrer: vorher.adresse });
}
