/* 02 / Projekte: horizontale Strecke mit Startnummern-Tafeln.
 *
 * Ab 768 px und ohne "weniger Bewegung": Abschnitt wird gepinnt, vertikales Scrollen
 * schiebt die Tafeln nach links (scrub). Ohne JavaScript oder mit "weniger Bewegung"
 * ist die Bühne ein normaler, horizontal scrollbarer Bereich.
 * Unter 768 px: senkrechte Liste mit eigenen Einblendungen. */

import { useRef, type CSSProperties } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Bild from '../components/Bild';
import { Abschnittskopf } from '../components/Teile';
import { TLink } from '../components/Uebergang';
import { projekte, anzahlBilder, type Projekt } from '../data';
import { gsap, ScrollTrigger, useGSAP, scrollenZu } from '../lib/bewegung';

const ANZAHL = String(projekte.length).padStart(2, '0');
const jahre = [...new Set(projekte.map((p) => p.jahr))];

export default function ProjektStrecke() {
  const huelle = useRef<HTMLElement>(null);
  const fenster = useRef<HTMLDivElement>(null);
  const spur = useRef<HTMLDivElement>(null);
  const zaehler = useRef<HTMLSpanElement>(null);
  const balken = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = huelle.current, b = fenster.current, s = spur.current;
      if (!el || !b || !s) return;
      const tafeln = gsap.utils.toArray<HTMLElement>('[data-tafel]', s);
      let aktuell = -1;

      // Fortschritt "01 / 06": welche Tafel steht gerade in der Mitte?
      const zeigen = (mitte: number) => {
        let i = 0;
        tafeln.forEach((t, j) => {
          if (t.offsetLeft <= mitte) i = j;
        });
        if (i === aktuell) return;
        aktuell = i;
        if (zaehler.current) zaehler.current.textContent = String(i + 1).padStart(2, '0');
        balken.current?.querySelectorAll('span').forEach((seg, j) => seg.toggleAttribute('data-an', j <= i));
      };

      const mm = gsap.matchMedia();

      // Breit + Bewegung erlaubt: pinnen und horizontal schieben
      mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
        b.classList.add('start-gepinnt');
        const distanz = () => Math.max(0, s.scrollWidth - b.clientWidth);
        const fahrt = gsap.to(s, {
          x: () => -distanz(),
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top top',
            end: () => `+=${distanz()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            anticipatePin: 1,
            onUpdate: (self) => zeigen(self.progress * distanz() + innerWidth * 0.55),
          },
        });

        // Bilder öffnen sich, sobald ihre Tafel von rechts hereinkommt, und wandern leicht mit
        tafeln.forEach((t) => {
          const maske = t.querySelector<HTMLElement>('[data-maske]');
          const bild = maske?.firstElementChild;
          if (!maske || !bild) return;
          gsap.set(maske, { clipPath: 'inset(0% 0% 100% 0%)' });
          gsap.set(bild, { scale: 1.3 });
          // Tafeln, die schon vor dem Schieben sichtbar sind, öffnen sich beim normalen Hineinscrollen
          const schonDa = t.offsetLeft < innerWidth * 0.92;
          gsap
            .timeline({
              scrollTrigger: schonDa
                ? { trigger: el, start: 'top 45%', once: true }
                : { trigger: t, containerAnimation: fahrt, start: 'left 92%', once: true },
            })
            .to(maske, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'schnitt' })
            .to(bild, { scale: 1.1, duration: 1.6, ease: 'raus' }, 0);
          gsap.fromTo(
            bild,
            { xPercent: -5 },
            { xPercent: 5, ease: 'none', scrollTrigger: { trigger: t, containerAnimation: fahrt, start: 'left right', end: 'right left', scrub: true } },
          );
        });

        // Tastatur: fokussierte Tafel ins Bild scrollen (die Bühne selbst scrollt nicht)
        const fokus = (e: FocusEvent) => {
          const t = (e.target as HTMLElement).closest<HTMLElement>('[data-tafel], [data-ende]');
          const st = fahrt.scrollTrigger;
          if (!t || !st) return;
          const d = distanz() || 1;
          const ziel = gsap.utils.clamp(0, d, t.offsetLeft - (innerWidth - t.offsetWidth) / 2);
          scrollenZu(st.start + (ziel / d) * (st.end - st.start));
        };
        s.addEventListener('focusin', fokus);
        zeigen(innerWidth * 0.55);
        return () => {
          s.removeEventListener('focusin', fokus);
          b.classList.remove('start-gepinnt');
        };
      });

      // Breit + weniger Bewegung: normaler horizontaler Scrollbereich, nur der Zähler läuft mit
      mm.add('(min-width: 768px) and (prefers-reduced-motion: reduce)', () => {
        const scroll = () => zeigen(b.scrollLeft + innerWidth * 0.55);
        b.addEventListener('scroll', scroll, { passive: true });
        scroll();
        return () => b.removeEventListener('scroll', scroll);
      });

      // Schmal: Bilder öffnen sich beim Hineinscrollen, Nummern fahren von unten herein
      mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', () => {
        tafeln.forEach((t) => {
          const maske = t.querySelector<HTMLElement>('[data-maske]');
          const bild = maske?.firstElementChild;
          const nr = t.querySelector('[data-nummer]');
          const tl = gsap.timeline({ scrollTrigger: { trigger: t, start: 'top 82%', once: true } });
          if (maske && bild) {
            tl.fromTo(maske, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'schnitt' }).fromTo(
              bild,
              { scale: 1.25 },
              { scale: 1, duration: 1.5, ease: 'raus' },
              0,
            );
          }
          if (nr) tl.from(nr, { yPercent: 100, duration: 1, ease: 'schnitt' }, 0.1);
        });
      });

      // Neue Höhen (Bilder, Schriften) → Positionen neu berechnen
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    },
    { scope: huelle },
  );

  return (
    <section ref={huelle} aria-labelledby="projekte-titel" className="relative bg-stahl text-weiss">
      <div className="relative flex flex-col md:h-[100svh] md:min-h-[620px]">
        {/* Kopf */}
        <div className="rand pt-[clamp(4rem,9vw,6rem)] md:pt-[calc(var(--spacing-kopf)+1.5rem)]" aria-hidden="true">
          <Abschnittskopf nummer="02" titel="Projekte" />
        </div>

        {/* Fenster (scrollt nativ, ausser wenn gepinnt) und Spur mit allen Tafeln */}
        <div ref={fenster} className="start-fenster md:min-h-0 md:flex-1">
        <div ref={spur} className="relative flex flex-col md:h-full md:w-max md:flex-row md:items-stretch">
          {/* Einstieg */}
          <div className="rand flex shrink-0 flex-col justify-between gap-8 pt-10 pb-12 md:w-[clamp(22rem,36vw,38rem)] md:pt-8 md:pb-8">
            <div>
              <h2 id="projekte-titel" className="display text-[clamp(4.5rem,9.5vw,10.5rem)]">
                Pro&shy;jekte
              </h2>
              <p className="mt-6 max-w-[26ch] text-[clamp(1.15rem,1.5vw,1.45rem)] leading-snug [font-stretch:95%]">
                {projekte.length} Projekte{jahre.length === 1 ? ` aus ${jahre[0]}` : ''}. Konzerte, Festivals und Events am Bodensee und im Thurgau.
              </p>
            </div>
            {/* Übersicht wie eine Startliste: Nummer, Name, Ort */}
            <div className="hidden md:block" aria-hidden="true">
              <ol className="label space-y-2">
                {projekte.map((p) => (
                  <li key={p.slug} className="flex items-baseline gap-3">
                    <span className="text-eis tabular-nums">{p.nummer}</span>
                    <span className="whitespace-nowrap">{p.titel}</span>
                    <span className="min-w-4 flex-1 border-b border-dotted border-weiss/25" />
                    <span className="text-grau">{p.ort || p.kategorie}</span>
                  </li>
                ))}
              </ol>
              <p className="label mt-8 flex items-center gap-3 text-grau">
                Weiterscrollen <ArrowRight className="h-4 w-4 text-eis" />
              </p>
            </div>
          </div>

          {projekte.map((p, i) => (
            <Tafel key={p.slug} projekt={p} gerade={i % 2 === 1} />
          ))}

          {/* Ende: alle Projekte */}
          <TLink
            to="/projekte/"
            data-ende=""
            data-cursor="Öffnen"
            className="auf-hell group relative flex shrink-0 flex-col justify-between gap-16 bg-eis p-[var(--spacing-rand)] text-schwarz focus-visible:[outline-offset:-8px] md:w-[clamp(25rem,40vw,44rem)]"
          >
            <span className="label flex justify-between">
              <span>Übersicht</span>
              <span>
                {ANZAHL} Projekte · {anzahlBilder} Bilder
              </span>
            </span>
            <span className="flex items-end justify-between gap-4">
              <span className="display min-w-0 text-[clamp(3.5rem,6.2vw,7.5rem)]">
                Alle
                <br />
                Projekte
              </span>
              <span className="grid h-16 w-16 shrink-0 place-items-center bg-schwarz text-eis transition-transform duration-500 ease-[var(--ease-raus)] group-hover:-rotate-45 md:h-20 md:w-20" aria-hidden="true">
                <ArrowRight className="h-8 w-8" />
              </span>
            </span>
          </TLink>
        </div>
        </div>

        {/* Fortschritt (nur im horizontalen Modus) */}
        <div className="rand label hidden items-center gap-5 border-t border-linie py-4 md:flex" aria-hidden="true">
          <span className="tabular-nums">
            <span ref={zaehler} className="text-eis">
              01
            </span>{' '}
            / {ANZAHL}
          </span>
          <div ref={balken} className="flex flex-1 gap-1">
            {projekte.map((p, i) => (
              <span key={p.slug} data-an={i === 0 ? '' : undefined} className="h-[3px] flex-1 bg-weiss/15 transition-colors duration-300 data-[an]:bg-eis" />
            ))}
          </div>
          <span className="text-grau">Projekte {jahre.join(', ')}</span>
        </div>
      </div>
    </section>
  );
}

/** Eine Tafel: Startnummer, Bild, Daten, Titel. Die ganze Tafel ist ein Link. */
function Tafel({ projekt: p, gerade }: { projekt: Projekt; gerade: boolean }) {
  const b = p.vorschaubild;
  const meta = [p.datum, p.ort, p.kategorie].filter(Boolean);
  const id = `tafel-${p.slug}`;
  return (
    <TLink
      to={p.pfad}
      data-tafel=""
      data-cursor="Öffnen"
      aria-labelledby={`${id}-titel`}
      aria-describedby={`${id}-text`}
      className="group rand relative flex shrink-0 flex-col gap-6 border-t border-linie py-10 focus-visible:[outline-offset:-6px] md:gap-5 md:border-t-0 md:border-l md:px-[clamp(1.25rem,2.2vw,2.5rem)] md:py-6"
    >
      {/* Startnummer und Pfeil */}
      <div className="flex items-start justify-between gap-6">
        <div className="overflow-hidden">
          <span data-nummer="" className="display umriss start-kontur-fein block text-[clamp(5rem,8.5vw,8.5rem)] leading-[0.8] text-eis transition-colors duration-300 group-hover:[-webkit-text-fill-color:var(--color-eis)]">
            {p.nummer}
          </span>
        </div>
        <span className="label flex items-center gap-3 text-grau">
          <span className="tabular-nums">
            {p.nummer} / {ANZAHL}
          </span>
          <span className="grid h-10 w-10 place-items-center border border-weiss/30 text-weiss transition-colors duration-300 group-hover:border-eis group-hover:bg-eis group-hover:text-schwarz" aria-hidden="true">
            <ArrowUpRight className="h-5 w-5" />
          </span>
        </span>
      </div>

      {/* Bild und Text: Hochformat nebeneinander, Querformat untereinander (abwechselnd Text oben) */}
      <div className={`flex flex-col gap-5 md:flex-1 ${b.hoch ? 'md:flex-row md:items-end md:gap-7' : `md:justify-between ${gerade ? 'md:flex-col-reverse' : ''}`}`}>
        <div
          data-maske=""
          data-hoch={b.hoch ? '' : undefined}
          className="start-tafelbild overflow-hidden"
          style={{ '--v': String(b.breite / b.hoehe), '--vm': b.hoch ? '4 / 5' : '4 / 3' } as CSSProperties}
        >
          <Bild bild={b} sizes="(min-width: 768px) 40vw, 100vw" className="h-full w-full" style={{ aspectRatio: 'auto' }} dekorativ />
        </div>
        <div className={b.hoch ? 'md:w-[clamp(15rem,19vw,21rem)]' : 'max-w-[min(100%,30rem)]'}>
          <p className="label flex flex-wrap gap-x-2 border-t border-weiss/25 pt-3 text-grau">
            {meta.map((m, i) => (
              <span key={m} className={i === 0 ? 'text-weiss' : ''}>
                {m}
                {i < meta.length - 1 && <span aria-hidden="true"> ·</span>}
              </span>
            ))}
          </p>
          <h3 id={`${id}-titel`} className="display mt-3 text-[clamp(2.25rem,3.4vw,3.6rem)] transition-colors duration-300 group-hover:text-eis">
            {p.titel}
          </h3>
          <p id={`${id}-text`} className="mt-3 max-w-[38ch] leading-snug text-grau [font-stretch:95%]">
            {p.kurztext}
          </p>
        </div>
      </div>
    </TLink>
  );
}
