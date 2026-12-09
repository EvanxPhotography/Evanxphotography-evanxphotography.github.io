/* Bewegung: GSAP mit Plugins, Lenis (weiches Scrollen) und kleine Hilfen.
 * Alle Komponenten importieren gsap & Co. von hier, damit die Plugins nur einmal
 * registriert werden und es nur ein Animationssystem gibt. */

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';
import type Lenis from 'lenis';

export const imBrowser = typeof window !== 'undefined';

if (imBrowser) {
  gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
  gsap.defaults({ ease: 'power3.out', duration: 0.9 });
  // Eigene Kurven, passend zu --ease-schnitt und --ease-raus in index.css
  gsap.registerEase('schnitt', (p: number) => kubisch(0.77, 0, 0.18, 1, p));
  gsap.registerEase('raus', (p: number) => kubisch(0.16, 1, 0.3, 1, p));
}

export { gsap, ScrollTrigger, SplitText, useGSAP };

/** Nutzer möchte weniger Bewegung */
export const wenigerBewegung = () => imBrowser && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Maus oder Trackpad (kein Touch) */
export const feinerZeiger = () => imBrowser && matchMedia('(hover: hover) and (pointer: fine)').matches;

/** Schmaler Bildschirm (Handy) */
export const istSchmal = () => imBrowser && matchMedia('(max-width: 767px)').matches;

// ---------------------------------------------------------------- Lenis

let lenis: Lenis | null = null;
export const lenisSetzen = (l: Lenis | null) => {
  lenis = l;
};
export const holeLenis = () => lenis;

/** Nach oben springen (ohne Animation), mit oder ohne Lenis */
export function nachObenSpringen() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  else window.scrollTo(0, 0);
}

/** Weich zu einem Element oder einer Position scrollen */
export function scrollenZu(ziel: HTMLElement | number, versatz = 0) {
  if (lenis && !wenigerBewegung()) lenis.scrollTo(ziel, { offset: versatz, duration: 1.2 });
  else if (typeof ziel === 'number') window.scrollTo(0, ziel);
  else window.scrollTo(0, ziel.getBoundingClientRect().top + window.scrollY + versatz);
}

/** Scrollen sperren, z. B. solange das Menü oder die Lightbox offen ist */
export function scrollSperren(an: boolean) {
  if (lenis) (an ? lenis.stop() : lenis.start());
  document.documentElement.style.overflow = an ? 'hidden' : '';
}

// ---------------------------------------------------------------- Ladeanimation

/** Ruft fn auf, sobald die Ladeanimation fertig ist bzw. der Vorhang eines Seitenwechsels
 *  wegfährt (oder sofort, wenn beides gerade nicht läuft). So spielen die Auftritte einer
 *  Seite erst, wenn man sie auch sieht. */
export function wennGeladen(fn: () => void) {
  if (!imBrowser) return () => {};
  const html = document.documentElement;
  if (!html.classList.contains('ladet') && !html.classList.contains('wechselt')) {
    fn();
    return () => {};
  }
  const h = () => fn();
  window.addEventListener('ew:geladen', h, { once: true });
  return () => window.removeEventListener('ew:geladen', h);
}

// ---------------------------------------------------------------- Kubische Bézierkurve

function kubisch(x1: number, y1: number, x2: number, y2: number, t: number) {
  // Newton-Verfahren: x(s) = t lösen, dann y(s) zurückgeben
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  let s = t;
  for (let i = 0; i < 6; i++) {
    const x = ((ax * s + bx) * s + cx) * s - t;
    const dx = (3 * ax * s + 2 * bx) * s + cx;
    if (Math.abs(x) < 1e-5 || dx === 0) break;
    s -= x / dx;
  }
  return ((ay * s + by) * s + cy) * s;
}
