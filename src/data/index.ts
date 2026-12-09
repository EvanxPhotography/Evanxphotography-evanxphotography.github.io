/* Daten der Website
 * ----------------------------------------------------------------------------
 * Einzige Quelle für Inhalte:
 *   projekte.json  Projekte (Reihenfolge = Reihenfolge auf der Website), Texte, Bilder mit Alt-Text
 *   seiten.json    Name, Kontakt, Titel und Beschreibungen der Seiten, Lieblingsbilder
 *   bilder.json    wird von "npm run bilder" geschrieben: Grösse, Breiten, Grundfarbe, Belichtung
 *
 * Diese Datei verbindet die drei und liefert fertige Objekte für die Komponenten.
 * ---------------------------------------------------------------------------- */

import projekteJson from './projekte.json';
import seitenJson from './seiten.json';
import bilderJson from './bilder.json';

export type Belichtung = {
  blende: string | null;
  zeit: string | null;
  iso: string | null;
  brennweite: string | null;
  uhrzeit: string | null;
};

type BildDatei = {
  breite: number;
  hoehe: number;
  breiten: number[];
  farbe: string;
  belichtung: Belichtung | null;
};

export type Bild = BildDatei & {
  /** "ordner/dateiname", z. B. "felix-jaehn/ew-01548" */
  key: string;
  alt: string;
  /** Hochformat? */
  hoch: boolean;
};

export type Projekt = {
  slug: string;
  /** "01" bis "06" */
  nummer: string;
  titel: string;
  jahr: string;
  datum: string;
  ort: string;
  kategorie: string;
  kurztext: string;
  beschreibung: string;
  story: string[];
  titelbild: Bild;
  vorschaubild: Bild;
  bilder: Bild[];
  pfad: string;
};

const dateien = bilderJson as Record<string, BildDatei>;

/** Basis-Pfad der Website ("/" bei evanxphotography.com) */
export const BASIS = import.meta.env.BASE_URL;

/** Pfad innerhalb der Website, z. B. url('projekte/') → "/projekte/" */
export const url = (pfad = '') => BASIS + pfad.replace(/^\//, '');

// Alt-Texte aus allen Projekten, damit Bilder aus seiten.json ihren Alt-Text finden
const altTexte = new Map<string, string>();
for (const p of projekteJson.projekte) {
  altTexte.set(p.titelbild.bild, p.titelbild.alt);
  for (const b of p.bilder) if (!altTexte.has(b.bild)) altTexte.set(b.bild, b.alt);
}
altTexte.set(seitenJson.portrait.bild, seitenJson.portrait.alt);

/** Bild-Objekt zu einem Schlüssel. Fehlt das Bild in bilder.json, gibt es eine Warnung im Build. */
export function bild(key: string, alt?: string): Bild {
  const datei = dateien[key];
  if (!datei) {
    if (import.meta.env.DEV || import.meta.env.SSR) console.warn(`[daten] Bild fehlt in bilder.json: ${key} – "npm run bilder" ausführen`);
    return { key, alt: alt ?? '', breite: 1600, hoehe: 1067, breiten: [], farbe: '#151a20', belichtung: null, hoch: false };
  }
  return { ...datei, key, alt: alt ?? altTexte.get(key) ?? '', hoch: datei.hoehe > datei.breite };
}

/** srcset für ein Format, z. B. "/fotos/felix-jaehn/ew-01548-640.avif 640w, …" */
export function srcset(b: Bild, format: 'avif' | 'webp') {
  return b.breiten.map((w) => `${url(`fotos/${b.key}-${w}.${format}`)} ${w}w`).join(', ');
}

/** Einzelne Datei in einer bestimmten Breite (nimmt die nächstgrössere vorhandene) */
export function bildUrl(b: Bild, breite = 1280, format: 'avif' | 'webp' = 'webp') {
  const w = b.breiten.find((x) => x >= breite) ?? b.breiten[b.breiten.length - 1];
  return url(`fotos/${b.key}-${w}.${format}`);
}

/** Pfad des Vorschaubilds für Social Media (1200 × 630 JPG) */
export const ogBildUrl = (key: string) => url(`og/${key.replace('/', '-')}.jpg`);

// ---------------------------------------------------------------- Projekte

export const projekte: Projekt[] = projekteJson.projekte.map((p, i) => ({
  slug: p.slug,
  nummer: String(i + 1).padStart(2, '0'),
  titel: p.titel,
  jahr: p.jahr,
  datum: p.datum,
  ort: p.ort,
  kategorie: p.kategorie,
  kurztext: p.kurztext,
  beschreibung: p.beschreibung,
  story: p.story,
  titelbild: bild(p.titelbild.bild, p.titelbild.alt),
  vorschaubild: bild(p.vorschaubild),
  bilder: p.bilder.map((b) => bild(b.bild, b.alt)),
  /** Pfad für Links innerhalb der Website (ohne Basis), z. B. /projekte/felix-jaehn/ */
  pfad: `/projekte/${p.slug}/`,
}));

export const projektVon = (slug?: string) => projekte.find((p) => p.slug === slug);

/** Alle Bilder aus allen Projekten, jeweils mit dem Projekt, aus dem sie stammen */
export const alleBilder = projekte.flatMap((p) => p.bilder.map((b) => ({ ...b, projekt: p })));

/** Gesamtzahl Bilder */
export const anzahlBilder = alleBilder.length;

// ---------------------------------------------------------------- Seite

export const site = {
  website: seitenJson.website,
  marke: seitenJson.marke,
  name: seitenJson.name,
  email: seitenJson.email,
  instagram: seitenJson.instagram,
  instagramName: seitenJson.instagramName,
  /** leer = WhatsApp wird nirgends angezeigt */
  whatsapp: seitenJson.whatsapp,
  formspree: seitenJson.formspree,
  /** leer = keine Besucherstatistik (Zähler und Abschnitt in der Datenschutzerklärung fallen weg) */
  goatcounter: seitenJson.goatcounter,
  jahr: seitenJson.jahr,
  /** Version der Website, z. B. 2.1.2.2 (Aufbau siehe _hinweis in seiten.json) */
  version: seitenJson.version,
};

/** Die Lieblingsbilder (Startseite) */
export const favoriten: Bild[] = seitenJson.startseite.lieblingsbilder.map((k) => bild(k));

/** Porträt für "Über mich" (nicht im Hero verwenden) */
export const portrait = bild(seitenJson.portrait.bild, seitenJson.portrait.alt);

export type SeitenSchluessel = keyof typeof seitenJson.seiten;
export const seitenTexte = seitenJson.seiten;
