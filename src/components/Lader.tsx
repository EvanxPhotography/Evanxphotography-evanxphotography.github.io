/* Ladeanimation bei jedem Aufruf der Website (nicht bei Seitenwechseln innerhalb der Seite).
 *
 * Sie wartet, bis die Seite wirklich geladen ist: Schriften, die Bilder der Einstiegsseite,
 * die Menübilder und auf der Startseite die 3D-Blende (siehe lib/vorladen.ts). Der Zähler
 * zeigt den echten Fortschritt, die Blende öffnet sich mit. Mindestens MIN_DAUER, damit die
 * Animation auch mit vollem Cache zu sehen ist, höchstens MAX_DAUER, damit niemand bei
 * langsamer Verbindung hängen bleibt.
 *
 * Das HTML ist schon im Server-HTML; angezeigt wird es nur, wenn das Inline-Skript in
 * index.html die Klasse "ladet" gesetzt hat. Am Ende wird das Ereignis "ew:geladen"
 * gesendet, auf das z. B. der Hero wartet (siehe wennGeladen in lib/bewegung.ts). */

import { useEffect, useRef } from 'react';
import Blende, { type BlendeSteuerung } from './Blende';
import { gsap, ScrollTrigger, scrollSperren, wenigerBewegung } from '../lib/bewegung';
import { angemeldet, einstiegsBilder, bildBereit, restLaden } from '../lib/vorladen';

const MIN_DAUER = 1.2; // Sekunden
const MAX_DAUER = 10;
/** Kam das Skript erst nach der CSS-Notbremse in index.css an, ist die Ladeanimation schon weg */
const NOTBREMSE_MS = 8000;

export default function Lader() {
  const huelle = useRef<HTMLDivElement>(null);
  const zaehler = useRef<HTMLSpanElement>(null);
  const status = useRef<HTMLSpanElement>(null);
  const blende = useRef<BlendeSteuerung>(null);

  useEffect(() => {
    const html = document.documentElement;
    const el = huelle.current;
    if (!html.classList.contains('ladet') || !el) {
      restLaden();
      return;
    }

    let vorbei = false;
    const abschliessen = () => {
      if (vorbei) return;
      vorbei = true;
      window.dispatchEvent(new Event('ew:geladen'));
      const weg = () => {
        html.classList.remove('ladet', 'lader-js');
        scrollSperren(false);
        // Schriften und Bilder können Höhen verändert haben
        ScrollTrigger.refresh();
        restLaden();
      };
      if (wenigerBewegung()) gsap.to(el, { autoAlpha: 0, duration: 0.3, onComplete: weg });
      else gsap.timeline().to(el, { yPercent: -110, skewY: -5, duration: 0.7, ease: 'schnitt' }).add(weg);
    };

    if (performance.now() > NOTBREMSE_MS) {
      abschliessen();
      return;
    }
    html.classList.add('lader-js'); // hält die CSS-Notbremse an

    const start = performance.now();
    let echt = 0; // tatsächlicher Fortschritt 0 … 1
    let alleFertig = false;
    const anzeige = { wert: 0 };

    // Jeden Frame: Anzeige läuft dem echten Fortschritt weich hinterher, aber nie schneller als MIN_DAUER
    const takt = () => {
      const sek = (performance.now() - start) / 1000;
      const ziel = Math.min(alleFertig ? 1 : echt * 0.98, sek / MIN_DAUER);
      anzeige.wert += (ziel - anzeige.wert) * (wenigerBewegung() ? 1 : 0.14);
      if (ziel - anzeige.wert < 0.002) anzeige.wert = ziel;
      blende.current?.setzen(anzeige.wert * 0.85, anzeige.wert * -1.2);
      if (zaehler.current) zaehler.current.textContent = String(Math.round(anzeige.wert * 100)).padStart(3, '0');
      if ((alleFertig && anzeige.wert >= 1) || sek > MAX_DAUER) {
        gsap.ticker.remove(takt);
        abschliessen();
      }
    };
    gsap.ticker.add(takt);

    // Nach dem ersten Frame: Lenis läuft, alle Komponenten haben sich angemeldet
    const rahmen = requestAnimationFrame(() => {
      if (vorbei) return;
      scrollSperren(true);
      const bilder = einstiegsBilder();
      const extra = angemeldet();
      const gesamt = 1 + bilder.length + extra.reduce((s, a) => s + a.gewicht, 0);
      let erledigt = 0;
      let bilderFertig = 0;
      const schreiben = () => {
        if (status.current) status.current.textContent = `Bilder ${String(bilderFertig).padStart(2, '0')} / ${String(bilder.length).padStart(2, '0')}`;
      };
      const zaehlen = (gewicht: number, istBild = false) => () => {
        erledigt += gewicht;
        if (istBild) bilderFertig++;
        echt = erledigt / gesamt;
        schreiben();
      };
      schreiben();
      Promise.all([
        document.fonts.ready.then(zaehlen(1)),
        ...bilder.map((img) => bildBereit(img).then(zaehlen(1, true))),
        ...extra.map((a) => a.versprechen.then(zaehlen(a.gewicht))),
      ]).then(() => {
        alleFertig = true;
      });
    });

    return () => {
      cancelAnimationFrame(rahmen);
      gsap.ticker.remove(takt);
    };
  }, []);

  return (
    <div ref={huelle} className="lader fixed inset-0 z-[100] flex-col justify-between bg-schwarz p-[var(--spacing-rand)] text-weiss" aria-hidden="true">
      <div className="label flex justify-between text-grau">
        <span>evanxphotography</span>
        <span ref={status} className="tabular-nums">
          Lädt
        </span>
      </div>
      <div className="flex justify-center">
        <Blende ref={blende} offen={0} skala className="h-[min(56vmin,420px)] w-[min(56vmin,420px)]" />
      </div>
      <div className="flex items-end justify-between">
        <span ref={zaehler} className="display text-[clamp(4rem,14vw,10rem)] tabular-nums text-eis">
          000
        </span>
        <span className="label pb-3 text-grau">Evan Winter / Fotografie</span>
      </div>
    </div>
  );
}
