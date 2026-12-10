/* Kleine gemeinsame Teile: Navigation, nummerierter Abschnittskopf. */

import { projekte, favoriten, portrait, bild, seitenTexte, type Bild } from '../data';

export type NavEintrag = { nr: string; name: string; pfad: string; bild: Bild };

/** Hauptnavigation (Menü und Footer) */
export const NAVIGATION: NavEintrag[] = [
  { nr: '01', name: 'Start', pfad: '/', bild: favoriten[favoriten.length - 1] ?? projekte[0].titelbild },
  { nr: '02', name: 'Projekte', pfad: '/projekte/', bild: projekte[0].titelbild },
  { nr: '03', name: 'Bilder', pfad: '/bilder/', bild: projekte[1].titelbild },
  { nr: '04', name: 'Über mich', pfad: '/ueber-mich/', bild: portrait },
  { nr: '05', name: 'Kontakt', pfad: '/kontakt/', bild: bild(seitenTexte.kontakt.ogBild) },
];

/** Nummerierter Kopf eines Abschnitts: "02 ——— PROJEKTE ……… 6 Einträge" */
export function Abschnittskopf({ nummer, titel, zusatz, hell = false, className = '' }: { nummer: string; titel: string; zusatz?: string; hell?: boolean; className?: string }) {
  return (
    <div className={`label flex items-center gap-4 ${hell ? 'text-schwarz' : 'text-weiss'} ${className}`}>
      <span className={hell ? 'text-schwarz' : 'text-eis'}>{nummer}</span>
      <span className={`h-px w-10 sm:w-16 ${hell ? 'bg-schwarz' : 'bg-weiss/50'}`} aria-hidden="true" />
      <span>{titel}</span>
      {zusatz && (
        <>
          <span className={`h-px flex-1 ${hell ? 'bg-schwarz/25' : 'bg-linie'}`} aria-hidden="true" />
          <span className={hell ? 'text-grau-dunkel' : 'text-grau'}>{zusatz}</span>
        </>
      )}
    </div>
  );
}
