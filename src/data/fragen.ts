/* Häufige Fragen. Einzige Quelle für den Text:
 *   - Kontaktseite (src/inhalt/Fragen.tsx, dort kommen bei einzelnen Antworten Links dazu)
 *   - Daten für Suchmaschinen (FAQPage in src/seo.ts)
 *   - llms.txt (scripts/prerender.mjs) */

import { site } from './index';

export type Frage = { id: string; frage: string; antwort: string };

const domain = site.website.replace(/^https?:\/\//, '');

export const FRAGEN: Frage[] = [
  {
    id: 'kosten',
    frage: 'Was kostet ein Shooting oder ein Event?',
    antwort: 'Das hängt vom Anlass ab und davon, was du dir wünschst. Schreib mir, dann bekommst du ein unverbindliches Angebot.',
  },
  {
    id: 'buchen',
    frage: 'Wie kann ich dich buchen?',
    antwort: 'Über das Kontaktformular, per E-Mail oder auf Instagram.',
  },
  {
    id: 'region',
    frage: 'Wo fotografierst du?',
    antwort: 'Meistens am Bodensee und im Thurgau, also in Kreuzlingen, Konstanz, Amriswil und Umgebung. Wenn es weiter weg ist, frag einfach.',
  },
  {
    id: 'dauer',
    frage: 'Wie lange dauert die Bearbeitung?',
    antwort: 'In der Regel bekommst du die fertigen Bilder 3 bis 7 Tage nach dem Anlass.',
  },
  {
    id: 'video',
    frage: 'Machst du auch Videos?',
    antwort: 'Ja, zum Beispiel für Events und Social Media. Bei Gottesdiensten mache ich teilweise auch den Livestream.',
  },
  {
    id: 'social',
    frage: 'Darf ich die Bilder auf Social Media posten?',
    antwort: `Ja. Nenn mich dabei bitte als Fotografen, zum Beispiel mit «Fotos: ${site.name}» oder ${site.instagramName}. Auf einer Website am liebsten mit Link auf ${domain}.`,
  },
  {
    id: 'download',
    frage: 'Wie bekomme ich die Fotos?',
    antwort: 'Du bekommst einen Link, über den du alle Bilder herunterladen kannst.',
  },
];
