/* Rahmen jeder Seite: Lader, Kopfzeile, Menü, Inhalt, Footer, Cursor, Körnung.
 * Startet das weiche Scrollen (Lenis) und kümmert sich beim Seitenwechsel um
 * Titel, Scroll-Position, Fokus und Besucherstatistik (mit Hinweis zur Zustimmung). */

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router';
import Lenis from 'lenis';
import { UebergangProvider } from './components/Uebergang';
import Kopfzeile, { Fortschritt } from './components/Kopfzeile';
import Menue from './components/Menue';
import Fusszeile from './components/Fusszeile';
import Cursor from './components/Cursor';
import Lader from './components/Lader';
import Sicher from './components/Sicher';
import { gsap, ScrollTrigger, lenisSetzen, wenigerBewegung, nachObenSpringen, imBrowser } from './lib/bewegung';
import { kopfFuer, kopfAnwenden } from './seo';
import { restLaden } from './lib/vorladen';
import { seiteGezeigt, statistikStarten } from './lib/statistik';
import StatistikHinweis from './components/StatistikHinweis';

const useIsoLayoutEffect = imBrowser ? useLayoutEffect : useEffect;

export default function Layout() {
  const { pathname, hash } = useLocation();
  const [menueOffen, setMenueOffen] = useState(false);
  const knopfRef = useRef<HTMLButtonElement>(null);
  const ersterAufruf = useRef(true);

  // Weiches Scrollen mit Lenis, getaktet von GSAP (ein gemeinsamer Takt für alles)
  useEffect(() => {
    if (wenigerBewegung()) return;
    const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, touchMultiplier: 1.2 });
    lenisSetzen(lenis);
    lenis.on('scroll', ScrollTrigger.update);
    const takt = (zeit: number) => lenis.raf(zeit * 1000);
    gsap.ticker.add(takt);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(takt);
      lenis.destroy();
      lenisSetzen(null);
    };
  }, []);

  // Seitenwechsel: Titel und Meta-Tags, nach oben, Fokus auf den Inhalt
  useIsoLayoutEffect(() => {
    if (ersterAufruf.current) {
      ersterAufruf.current = false;
      return;
    }
    kopfAnwenden(kopfFuer(pathname));
    if (!hash) nachObenSpringen();
    document.getElementById('inhalt')?.focus({ preventScroll: true });
    // Neue Seite kann andere Höhen haben
    requestAnimationFrame(() => ScrollTrigger.refresh());
    // übrige Bilder der neuen Seite still nachladen
    restLaden();
  }, [pathname]);

  // Besucherstatistik (nur mit Zustimmung, siehe lib/statistik.ts): Zähler laden, wenn früher
  // zugestimmt wurde. Der zweite Effekt läuft nach dem Effekt oben, Titel und kanonische Adresse
  // stimmen also schon.
  useEffect(() => {
    statistikStarten();
  }, []);
  useEffect(() => {
    seiteGezeigt(pathname);
  }, [pathname]);

  // Beim ersten Aufruf mit #anker (z. B. /kontakt/#anfrage) dorthin
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    // nur beim Start
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const schliessen = useCallback(() => setMenueOffen(false), []);

  return (
    <UebergangProvider>
      <a href="#inhalt" className="sr-only-fokus knopf fixed top-3 left-3 z-[100]">
        Zum Inhalt springen
      </a>
      <Sicher name="Statistik-Hinweis">
        <StatistikHinweis />
      </Sicher>
      <Sicher name="Lader">
        <Lader />
      </Sicher>
      <Kopfzeile menueOffen={menueOffen} onMenue={() => setMenueOffen((o) => !o)} knopfRef={knopfRef} />
      <Menue offen={menueOffen} onSchliessen={schliessen} knopfRef={knopfRef} />
      <main id="inhalt" tabIndex={-1}>
        <Sicher name="Seite" ersatz={<SeitenFehler />}>
          <Outlet />
        </Sicher>
      </main>
      <Fusszeile />
      <Sicher name="Fortschritt">
        <Fortschritt />
      </Sicher>
      <Sicher name="Cursor">
        <Cursor />
      </Sicher>
      <div className="koernung" aria-hidden="true" />
    </UebergangProvider>
  );
}

function SeitenFehler() {
  return (
    <section className="rand pt-40 pb-24">
      <p className="label text-eis">Fehler</p>
      <h1 className="display mt-4 text-[length:var(--text-display)]">Hier ist etwas schiefgelaufen</h1>
      <p className="fliesstext mt-6">
        Lade die Seite bitte neu. Wenn es wieder passiert, schreib mir kurz an die E-Mail-Adresse unten.
      </p>
    </section>
  );
}
