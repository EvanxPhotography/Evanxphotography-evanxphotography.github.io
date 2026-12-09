/* Hero der Startseite
 * - Name als riesige Typografie: EVAN (gefüllt) liegt hinter der Blende, WINTER (Umriss) davor
 * - Kamerablende: zuerst als SVG (auch Server-HTML und Ersatz), nach dem Laden als 3D-Objekt
 * - Scrollen öffnet und dreht die Blende, die aktuelle Blendenzahl steht live daneben
 * - Maus neigt das Objekt leicht
 * - Klick auf die Blende löst aus: kurz abblenden, Blitz, wieder öffnen */

import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Blende, { type BlendeSteuerung } from '../components/Blende';
import Sicher from '../components/Sicher';
import Skala from './Skala';
import { gsap, useGSAP, wenigerBewegung, feinerZeiger, istSchmal, wennGeladen } from '../lib/bewegung';
import { kann3D, blendenzahl, stufeVon, STUFEN, type BlendenZustand } from '../three/zustand';
import { ladenAnmelden } from '../lib/vorladen';
import './start.css';

// Eigenes Chunk mit three.js, wird nur im Browser und nur bei Bedarf geladen
const BlendeSzene = lazy(() => import('../three/BlendeSzene'));
/** Länger wartet die Ladeanimation nicht auf die 3D-Blende. Kommt sie später,
 *  steht bis dahin die SVG-Blende da und die 3D-Blende blendet weich darüber. */
const DREI_HOECHSTENS_MS = 4000;

/** Öffnung oben auf der Seite: f/5.6 */
const START_OFFEN = 0.5;
const START_ZAHL = blendenzahl(START_OFFEN);
const START_STUFE = stufeVon(START_OFFEN);

/** Beim Auslösen blendet die Blende kurz auf f/11, f/16 oder f/22 ab (wie eine echte Kamera) */
const AUSLOESE_ZIELE = [0.25, 0.125, 0.02];

export default function Hero() {
  const huelle = useRef<HTMLElement>(null);
  const svg = useRef<BlendeSteuerung>(null);
  const zahl = useRef<HTMLSpanElement>(null);
  const meldung = useRef<HTMLSpanElement>(null);
  const zustand = useRef<BlendenZustand>({ offen: START_OFFEN, drehung: 0, zeigerX: 0, zeigerY: 0 });
  const bereitRef = useRef(false);

  const [drei, setDrei] = useState(false); // 3D-Chunk laden und anzeigen?
  const [bereit, setBereit] = useState(false); // 3D hat das erste Bild gezeichnet
  const [sichtbar, setSichtbar] = useState(true); // Hero im Bildschirm?
  const [schmal, setSchmal] = useState(false);

  // Die Ladeanimation wartet, bis die 3D-Blende ihr erstes Bild gezeichnet hat (oder ausfällt)
  const dreiGeladen = useRef<() => void>(() => {});

  const onBereit = useCallback(() => {
    bereitRef.current = true;
    setBereit(true);
    dreiGeladen.current();
  }, []);
  // Fehler oder verlorener WebGL-Kontext: zurück zum SVG, an der aktuellen Stelle
  const onVerloren = useCallback(() => {
    bereitRef.current = false;
    setBereit(false);
    setDrei(false);
    svg.current?.setzen(zustand.current.offen, zustand.current.drehung);
    dreiGeladen.current();
  }, []);

  // 3D nur, wenn das Gerät es gut kann. Es lädt schon während der Ladeanimation,
  // damit danach alles bereit ist.
  useEffect(() => {
    setSchmal(istSchmal());
    if (!kann3D()) return;
    let fertig = () => {};
    const abmelden = ladenAnmelden(
      new Promise<void>((r) => {
        fertig = r;
      }),
      6,
    );
    dreiGeladen.current = fertig;
    setDrei(true);
    const uhr = window.setTimeout(() => fertig(), DREI_HOECHSTENS_MS);
    // Verschwindet der Hero vorher, soll die Ladeanimation nicht weiter auf ihn warten
    return () => {
      window.clearTimeout(uhr);
      abmelden();
      fertig();
    };
  }, []);

  // Renderschleife anhalten, wenn der Hero nicht im Bild ist
  useEffect(() => {
    const el = huelle.current;
    if (!el || !drei) return;
    const io = new IntersectionObserver(([e]) => setSichtbar(e.isIntersecting), { rootMargin: '80px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [drei]);

  useGSAP(
    (_ctx, contextSafe) => {
      const el = huelle.current;
      if (!el) return;
      const q = gsap.utils.selector(el);
      const ruhig = wenigerBewegung();
      const stand = { intro: ruhig ? 1 : 0, scroll: 0 };
      // Auslösen: wert 0 = Öffnung vom Scrollen, 1 = ganz auf das Ziel abgeblendet
      const ausloeser = { wert: 0, ziel: AUSLOESE_ZIELE[1] };
      let letzteZahl = START_ZAHL;
      let letzteStufe = START_STUFE;

      // Öffnung aus Intro und Scroll berechnen und überall eintragen
      const anwenden = () => {
        const offenScroll = START_OFFEN + (1 - START_OFFEN) * Math.min(1, stand.scroll / 0.8);
        const offenNormal = 0.02 + (offenScroll - 0.02) * stand.intro;
        const offen = offenNormal + (ausloeser.ziel - offenNormal) * ausloeser.wert;
        const drehung = stand.scroll * 1.5 - (1 - stand.intro) * 1.4;
        zustand.current.offen = offen;
        zustand.current.drehung = drehung;
        if (!bereitRef.current) svg.current?.setzen(offen, drehung);
        const f = blendenzahl(offen);
        if (f !== letzteZahl && zahl.current) {
          zahl.current.textContent = f;
          letzteZahl = f;
        }
        // aktive Stufe in der Liste neben der Blende und auf der SVG-Skala
        const s = stufeVon(offen);
        if (s !== letzteStufe) {
          el.querySelectorAll(`[data-stufe="${letzteStufe}"]`).forEach((e) => e.removeAttribute('data-aktiv'));
          el.querySelectorAll(`[data-stufe="${s}"]`).forEach((e) => e.setAttribute('data-aktiv', ''));
          letzteStufe = s;
        }
      };

      const zeigen = () => el.querySelectorAll('[data-reveal]').forEach((e) => e.classList.add('reveal-bereit'));

      // Klick auf die Blende: abblenden, Blitz, wieder öffnen. Gesperrt, bis alles fertig ist
      // (höchstens ein Blitz pro Sekunde). Mit "weniger Bewegung" ohne Blitz und ohne Animation.
      const knopf = q('[data-ausloeser]')[0];
      const blitz = q('[data-blitz]')[0];
      let laeuft = false;
      const ausloesen = contextSafe!(() => {
        if (laeuft || stand.intro < 1) return;
        laeuft = true;
        ausloeser.ziel = gsap.utils.random(AUSLOESE_ZIELE);
        if (meldung.current) meldung.current.textContent = `Ausgelöst mit f/${blendenzahl(ausloeser.ziel)}`;
        if (ruhig) {
          ausloeser.wert = 1;
          anwenden();
          gsap.delayedCall(0.8, () => {
            ausloeser.wert = 0;
            anwenden();
            laeuft = false;
          });
          return;
        }
        gsap
          .timeline()
          .to(ausloeser, { wert: 1, duration: 0.09, ease: 'power2.in', onUpdate: anwenden })
          .to(blitz, { autoAlpha: 0.75, duration: 0.03, ease: 'none' })
          .to(blitz, { autoAlpha: 0, duration: 0.6, ease: 'power2.out' })
          .to(ausloeser, { wert: 0, duration: 0.65, ease: 'power3.out', onUpdate: anwenden }, '<0.12')
          .add(() => {
            laeuft = false;
          }, '+=0.25');
      });
      knopf?.addEventListener('click', ausloesen);
      const knopfWeg = () => knopf?.removeEventListener('click', ausloesen);

      if (ruhig) {
        zeigen();
        return knopfWeg;
      }
      anwenden();

      // Scrollen: Blende öffnet sich und dreht, der Name weicht zur Seite
      gsap
        .timeline({ scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: 0.6 } })
        .to(stand, { scroll: 1, ease: 'none', duration: 1, onUpdate: anwenden }, 0)
        .to(q('[data-teil="evan"]'), { xPercent: -12, ease: 'none', duration: 1 }, 0)
        .to(q('[data-teil="winter"]'), { xPercent: 8, ease: 'none', duration: 1 }, 0)
        .to(q('[data-teil="blende"]'), { yPercent: 16, ease: 'none', duration: 1 }, 0)
        .to(q('[data-teil="info"]'), { autoAlpha: 0, y: -24, ease: 'none', duration: 0.35 }, 0);

      // Auftritt nach der Ladeanimation: Name fährt aus der Maske, Blende öffnet sich
      const intro = contextSafe!(() => {
        zeigen();
        gsap
          .timeline({ defaults: { ease: 'schnitt' } })
          .from(q('[data-wort]'), { yPercent: 104, duration: 1.3, stagger: 0.12 })
          .from(q('[data-dreh]'), { scale: 0.84, rotation: -35, autoAlpha: 0, duration: 1.5, ease: 'raus' }, 0.1)
          .to(stand, { intro: 1, duration: 1.9, ease: 'power3.inOut', onUpdate: anwenden }, 0.15)
          .from(q('[data-label]'), { yPercent: 110, duration: 0.9, stagger: 0.045 }, 0.5)
          .from(q('[data-linie]'), { scaleX: 0, duration: 1.1, stagger: 0.05 }, 0.35);
      });
      const abmelden = wennGeladen(intro);

      // Maus: 3D neigt sich (im Szenen-Takt), das SVG per CSS-Perspektive
      let weg = () => {};
      if (feinerZeiger()) {
        const svgEl = q('[data-svg]')[0];
        const rx = gsap.quickTo(svgEl, 'rotationX', { duration: 0.9, ease: 'power3' });
        const ry = gsap.quickTo(svgEl, 'rotationY', { duration: 0.9, ease: 'power3' });
        gsap.set(svgEl, { transformPerspective: 1100 });
        const bewegen = (e: PointerEvent) => {
          const x = (e.clientX / innerWidth) * 2 - 1;
          const y = (e.clientY / innerHeight) * 2 - 1;
          zustand.current.zeigerX = x;
          zustand.current.zeigerY = y;
          if (!bereitRef.current) {
            rx(-y * 9);
            ry(x * 12);
          }
        };
        window.addEventListener('pointermove', bewegen, { passive: true });
        weg = () => window.removeEventListener('pointermove', bewegen);
      }

      return () => {
        abmelden();
        weg();
        knopfWeg();
      };
    },
    { scope: huelle },
  );

  return (
    <section ref={huelle} className="start-hero relative isolate h-[100svh] min-h-[640px] overflow-hidden bg-schwarz md:min-h-[600px]" aria-labelledby="hero-titel">
      <div className="raster-linien pointer-events-none absolute inset-0" aria-hidden="true" />

      {/* Name: Klartext für Screenreader, sichtbar nur "EVAN WINTER" */}
      <h1 id="hero-titel" className="m-0">
        <span data-teil="evan" className="start-wort start-evan display z-0 text-weiss" data-reveal="">
          <span data-wort="">Evan</span>
        </span>{' '}
        <span data-teil="winter" className="start-wort start-winter display z-20 text-weiss" data-reveal="">
          <span data-wort="" className="umriss">
            Winter
          </span>
        </span>
        <span className="sr-only">, Fotograf am Bodensee und im Thurgau</span>
      </h1>

      {/* Blende: SVG als Grundlage, darüber das 3D-Objekt, sobald es bereit ist */}
      <div data-teil="blende" className="start-blende z-10">
        <div data-dreh="" data-reveal="" className="relative h-full w-full" aria-hidden="true">
          <div data-svg="" className={`absolute inset-0 transition-opacity duration-1000 ease-[var(--ease-raus)] ${bereit ? 'opacity-0' : 'opacity-100'}`}>
            <Skala aktiv={START_STUFE} className="absolute inset-0 h-full w-full" />
            {/* Blende ohne eigene Skala, so gross wie in der Skala vorgesehen (106 von 136) */}
            <div className="absolute inset-[11.03%]">
              <Blende ref={svg} offen={START_OFFEN} className="h-full w-full" />
            </div>
          </div>
          {drei && (
            <div className={`absolute -inset-[14%] transition-opacity duration-1000 ease-[var(--ease-raus)] ${bereit ? 'opacity-100' : 'opacity-0'}`}>
              <Sicher name="Blende 3D" ersatz={<Ausfall onAusfall={onVerloren} />}>
                <Suspense fallback={null}>
                  {/* Die ersten Bilder immer zeichnen, auch wenn der Hero nicht im Bild ist (z. B. nach
                      Neuladen weiter unten): Erst dann ist die 3D-Blende bereit und die Ladeanimation
                      wartet nicht vergeblich. Danach läuft sie nur, solange der Hero sichtbar ist. */}
                  <BlendeSzene zustand={zustand} aktiv={sichtbar || !bereit} schmal={schmal} onBereit={onBereit} onVerloren={onVerloren} />
                </Suspense>
              </Sicher>
            </div>
          )}
        </div>

        {/* Auslöser: unsichtbarer runder Knopf über der Blende */}
        <button type="button" data-ausloeser="" aria-label="Kamera auslösen" className="absolute inset-[12%] rounded-full" />
        <span ref={meldung} className="sr-only" aria-live="polite" />
      </div>

      {/* Live-Blendenzahl mit Skala der ganzen Stufen */}
      <div
        data-teil="info"
        className="absolute right-[var(--spacing-rand)] bottom-[calc(var(--unten)+var(--name)*0.98)] z-30 w-[7.25rem] md:right-auto md:bottom-auto md:left-[var(--spacing-rand)] md:top-[calc(var(--spacing-kopf)+7.5rem)] md:w-[13.5rem] xl:right-[var(--spacing-rand)] xl:left-auto xl:top-[max(calc(var(--spacing-kopf)+6.5rem),calc(48%-var(--blende)*0.52))]"
        aria-hidden="true"
      >
        <div data-reveal="">
          <div className="label flex items-center gap-3 text-grau max-md:flex-row-reverse">
            <span className="overflow-hidden">
              <span data-label="" className="block">
                Blende
              </span>
            </span>
            <span data-linie="" className="h-px flex-1 origin-left bg-weiss/40" />
          </div>
          <div className="overflow-hidden">
            <p data-label="" className="mt-1 font-mono max-md:text-right text-[clamp(1.9rem,3.4vw,3.25rem)] leading-none font-medium tracking-[-0.02em] text-eis tabular-nums">
              f/<span ref={zahl}>{START_ZAHL}</span>
            </p>
          </div>
          <ol className="label mt-3 hidden justify-between text-[0.625rem] text-grau md:flex [&>li[data-aktiv]]:text-eis">
            {STUFEN.map((s, i) => (
              <li
                key={s}
                data-stufe={i}
                data-aktiv={i === START_STUFE ? '' : undefined}
                className="relative pt-2 before:absolute before:top-0 before:left-1/2 before:h-1.5 before:w-px before:bg-current"
              >
                {s}
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Blitz beim Auslösen */}
      <div data-blitz="" className="pointer-events-none invisible absolute inset-0 z-40 bg-weiss opacity-0" aria-hidden="true" />
    </section>
  );
}

/** Wird gezeigt, wenn das 3D-Objekt ausfällt: meldet es dem Hero (SVG übernimmt) */
function Ausfall({ onAusfall }: { onAusfall: () => void }) {
  useEffect(() => {
    onAusfall();
  }, [onAusfall]);
  return null;
}
