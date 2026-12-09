/* Wiederverwendbare Bewegungs-Bausteine.
 * Alle respektieren "weniger Bewegung" (prefers-reduced-motion) und funktionieren
 * ohne JavaScript als normaler, sichtbarer Inhalt (Server-HTML). */

import { useRef, type ElementType, type ReactNode, type HTMLAttributes } from 'react';
import { gsap, ScrollTrigger, SplitText, useGSAP, wenigerBewegung, feinerZeiger, wennGeladen } from '../lib/bewegung';

// ---------------------------------------------------------------- Reveal

type RevealProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType;
  children: ReactNode;
  /** Zeilen (Standard), Wörter oder einzelne Zeichen nacheinander einblenden */
  art?: 'zeilen' | 'woerter' | 'zeichen';
  verzoegerung?: number;
  /** true = beim Laden der Seite statt beim Hineinscrollen */
  sofort?: boolean;
};

/** Text, der Zeile für Zeile (oder Zeichen für Zeichen) von unten aus einer Maske fährt.
 *
 *  Barrierefreiheit: Bei Überschriften (h1–h6) setzt SplitText ein aria-label mit dem
 *  ganzen Text und versteckt die Einzelteile. Bei anderen Elementen ist aria-label nicht
 *  erlaubt; dort wird der Text einmal unsichtbar für Screenreader ausgegeben und die
 *  animierte Fassung versteckt (ausser das Element ist ohnehin aria-hidden). */
export function Reveal({ as: Tag = 'div', children, art = 'zeilen', verzoegerung = 0, sofort = false, className = '', ...rest }: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const istUeberschrift = typeof Tag === 'string' && /^h[1-6]$/.test(Tag);
  const schonVersteckt = rest['aria-hidden'] === true || rest['aria-hidden'] === 'true';
  const mitKopie = !istUeberschrift && !schonVersteckt;

  useGSAP(
    (_ctx, contextSafe) => {
      const el = ref.current;
      if (!el) return;
      if (wenigerBewegung()) {
        el.classList.add('reveal-bereit');
        return;
      }
      let aufheben = () => {};
      const start = contextSafe!(() => {
        SplitText.create(el, {
          type: art === 'zeichen' ? 'lines,chars' : art === 'woerter' ? 'lines,words' : 'lines',
          mask: 'lines',
          linesClass: 'reveal-zeile',
          autoSplit: true,
          aria: istUeberschrift ? 'auto' : 'none',
          onSplit(self) {
            el.classList.add('reveal-bereit');
            const ziele = art === 'zeichen' ? self.chars : art === 'woerter' ? self.words : self.lines;
            return gsap.from(ziele, {
              yPercent: 118,
              duration: art === 'zeichen' ? 0.9 : 1.1,
              ease: 'raus',
              stagger: art === 'zeichen' ? 0.022 : art === 'woerter' ? 0.035 : 0.09,
              delay: verzoegerung,
              scrollTrigger: sofort ? undefined : { trigger: el, start: 'top 90%', once: true },
            });
          },
        });
      });
      // Erst nach dem Laden der Schriften teilen, sonst stimmen die Zeilen nicht
      document.fonts.ready.then(() => {
        aufheben = sofort ? wennGeladen(start) : (start(), () => {});
      });
      return () => aufheben();
    },
    { scope: ref },
  );

  if (mitKopie) {
    return (
      <Tag className={className} {...rest}>
        <span className="sr-only">{children}</span>
        <span ref={ref} data-reveal="" aria-hidden="true" className="block">
          {children}
        </span>
      </Tag>
    );
  }
  return (
    <Tag ref={ref} data-reveal="" className={className} {...rest}>
      {children}
    </Tag>
  );
}

// ---------------------------------------------------------------- Magnetisch

/** Folgt der Maus ein Stück, wenn sie in der Nähe ist (nur mit Maus/Trackpad) */
export function Magnetisch({ children, staerke = 0.3, className = '' }: { children: ReactNode; staerke?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const el = ref.current;
      if (!el || !feinerZeiger() || wenigerBewegung()) return;
      const xTo = gsap.quickTo(el, 'x', { duration: 0.7, ease: 'elastic.out(1, 0.45)' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.7, ease: 'elastic.out(1, 0.45)' });
      const bewegen = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * staerke);
        yTo((e.clientY - (r.top + r.height / 2)) * staerke);
      };
      const weg = () => {
        xTo(0);
        yTo(0);
      };
      el.addEventListener('pointermove', bewegen);
      el.addEventListener('pointerleave', weg);
      return () => {
        el.removeEventListener('pointermove', bewegen);
        el.removeEventListener('pointerleave', weg);
      };
    },
    { scope: ref },
  );
  return (
    <div ref={ref} className={`inline-block will-change-transform ${className}`}>
      {children}
    </div>
  );
}

// ---------------------------------------------------------------- Laufschrift

/** Endlos laufender Text. Wird beim Scrollen schneller. Der Inhalt wird für die
 *  Endlosschleife verdoppelt, die Kopie ist für Screenreader versteckt. */
export function Laufschrift({ children, dauer = 28, rueckwaerts = false, className = '' }: { children: ReactNode; dauer?: number; rueckwaerts?: boolean; className?: string }) {
  const huelle = useRef<HTMLDivElement>(null);
  const spur = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const el = spur.current;
      if (!el || wenigerBewegung()) return;
      const tween = rueckwaerts
        ? gsap.fromTo(el, { xPercent: -50 }, { xPercent: 0, ease: 'none', duration: dauer, repeat: -1 })
        : gsap.to(el, { xPercent: -50, ease: 'none', duration: dauer, repeat: -1 });
      let ziel = 1;
      const st = ScrollTrigger.create({
        trigger: huelle.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          ziel = 1 + Math.min(Math.abs(self.getVelocity()) / 350, 5);
        },
        onToggle: (self) => (self.isActive ? tween.play() : tween.pause()),
      });
      const tick = () => {
        const ts = tween.timeScale();
        tween.timeScale(ts + (ziel - ts) * 0.08);
        ziel += (1 - ziel) * 0.06;
      };
      gsap.ticker.add(tick);
      return () => {
        gsap.ticker.remove(tick);
        st.kill();
      };
    },
    { scope: huelle },
  );
  return (
    <div ref={huelle} className={`overflow-hidden whitespace-nowrap ${className}`}>
      <div ref={spur} className="inline-flex w-max will-change-transform">
        <div className="flex shrink-0">{children}</div>
        <div className="flex shrink-0" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Maske

/** Bild (oder anderer Inhalt) öffnet sich beim Hineinscrollen von unten nach oben.
 *  Das Innere skaliert dabei leicht zurück. */
export function Maske({ children, className = '', richtung = 'oben', verzoegerung = 0, sofort = false }: { children: ReactNode; className?: string; richtung?: 'oben' | 'links' | 'rechts'; verzoegerung?: number; sofort?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    (_ctx, contextSafe) => {
      const el = ref.current;
      if (!el || wenigerBewegung()) return;
      const zu = richtung === 'links' ? 'inset(0 100% 0 0)' : richtung === 'rechts' ? 'inset(0 0 0 100%)' : 'inset(100% 0 0 0)';
      gsap.set(el, { clipPath: zu });
      const innen = el.firstElementChild;
      if (innen) gsap.set(innen, { scale: 1.18 });
      const los = contextSafe!(() => {
        const tl = gsap.timeline({ delay: verzoegerung, scrollTrigger: sofort ? undefined : { trigger: el, start: 'top 88%', once: true } });
        tl.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.25, ease: 'schnitt' });
        if (innen) tl.to(innen, { scale: 1, duration: 1.6, ease: 'raus' }, 0);
      });
      if (sofort) return wennGeladen(los);
      los();
    },
    { scope: ref },
  );
  // overflow-clip: das vergrösserte Innere zählt sonst zur Seitenbreite (clip-path allein reicht nicht)
  return (
    <div ref={ref} className={`overflow-clip ${className}`}>
      {children}
    </div>
  );
}

// ---------------------------------------------------------------- Parallax

/** Inhalt bewegt sich beim Scrollen langsamer oder schneller als die Seite.
 *  staerke in Prozent der eigenen Höhe; negativ = Gegenrichtung. */
export function Parallax({ children, staerke = 10, className = '', innenClassName = '' }: { children: ReactNode; staerke?: number; className?: string; innenClassName?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const el = ref.current;
      if (!el || wenigerBewegung()) return;
      gsap.fromTo(
        el.firstElementChild,
        { yPercent: -staerke },
        { yPercent: staerke, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } },
      );
    },
    { scope: ref },
  );
  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <div className={`will-change-transform ${innenClassName}`}>{children}</div>
    </div>
  );
}
