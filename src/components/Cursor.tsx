/* Eigener Cursor (nur mit Maus/Trackpad und ohne "weniger Bewegung")
 * - Kleines Quadrat, das direkt folgt, und ein Rahmen, der leicht nachzieht
 * - Über Links und Knöpfen wird der Rahmen grösser
 * - Elemente mit data-cursor="Text" zeigen ein Schild mit diesem Text (z. B. "Öffnen")
 * - Auf hellem Hintergrund (Footer, weisse Flächen, hellblaue Knöpfe) wird er schwarz */

import { useEffect, useRef, useState } from 'react';
import { gsap, feinerZeiger, wenigerBewegung } from '../lib/bewegung';

// ---------------------------------------------------------------- Hintergrund hell?

let leinwand: CanvasRenderingContext2D | null = null;
const helligkeiten = new Map<string, number>();

/** Helligkeit 0 … 1 einer CSS-Farbe, -1 wenn (fast) durchsichtig. Über ein 1×1-Canvas,
 *  damit auch Formate wie oklab() oder color-mix() aus Tailwind richtig gelesen werden. */
function helligkeit(farbe: string) {
  const bekannt = helligkeiten.get(farbe);
  if (bekannt !== undefined) return bekannt;
  leinwand ??= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  if (!leinwand) return -1;
  leinwand.clearRect(0, 0, 1, 1);
  leinwand.fillStyle = '#000';
  leinwand.fillStyle = farbe;
  leinwand.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = leinwand.getImageData(0, 0, 1, 1).data;
  const wert = a < 128 ? -1 : (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  helligkeiten.set(farbe, wert);
  return wert;
}

/** Liegt unter diesem Element ein heller Hintergrund? Sucht das erste Element mit deckender Farbe. */
function hellerGrund(el: Element | null) {
  for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
    const h = helligkeit(getComputedStyle(e).backgroundColor);
    if (h >= 0) return h > 0.55;
  }
  return false;
}

export default function Cursor() {
  const huelle = useRef<HTMLDivElement>(null);
  const punkt = useRef<HTMLDivElement>(null);
  const rahmen = useRef<HTMLDivElement>(null);
  const [text, setText] = useState('');

  useEffect(() => {
    if (!feinerZeiger() || wenigerBewegung() || !punkt.current || !rahmen.current) return;
    const html = document.documentElement;
    html.classList.add('cursor-aktiv');
    const p = punkt.current!, r = rahmen.current!;
    gsap.set([p, r], { xPercent: -50, yPercent: -50, autoAlpha: 0 });
    const px = gsap.quickTo(p, 'x', { duration: 0.08, ease: 'none' });
    const py = gsap.quickTo(p, 'y', { duration: 0.08, ease: 'none' });
    const rx = gsap.quickTo(r, 'x', { duration: 0.45, ease: 'power3.out' });
    const ry = gsap.quickTo(r, 'y', { duration: 0.45, ease: 'power3.out' });
    let sichtbar = false;
    let zuletzt: Element | null = null;

    // Was liegt unter der Maus? Höchstens einmal pro Bild prüfen, auch beim Scrollen,
    // damit Schild und Farbe stimmen, wenn die Seite unter der stehenden Maus weiterläuft.
    let mx = -1, my = -1, geplant = false, hell = false;
    const pruefen = () => {
      geplant = false;
      if (mx < 0) return;
      const unten = document.elementFromPoint(mx, my);

      const jetztHell = hellerGrund(unten);
      if (jetztHell !== hell) {
        hell = jetztHell;
        huelle.current?.classList.toggle('cursor-hell', hell);
      }

      const ziel = unten?.closest('[data-cursor], a, button, [role="button"], label, input, textarea, select') ?? null;
      if (ziel === zuletzt) return;
      zuletzt = ziel;
      const beschriftung = ziel?.getAttribute('data-cursor') ?? '';
      const feld = ziel?.matches('input, textarea, select, label');
      setText(beschriftung);
      r.dataset.zustand = beschriftung ? 'text' : feld ? 'feld' : ziel ? 'link' : '';
    };
    const pruefenPlanen = () => {
      if (!geplant) {
        geplant = true;
        requestAnimationFrame(pruefen);
      }
    };

    const bewegen = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      if (!sichtbar) {
        gsap.set([p, r], { x: e.clientX, y: e.clientY });
        gsap.to([p, r], { autoAlpha: 1, duration: 0.2 });
        sichtbar = true;
      }
      px(e.clientX);
      py(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
      mx = e.clientX;
      my = e.clientY;
      pruefenPlanen();
    };
    const raus = () => {
      gsap.to([p, r], { autoAlpha: 0, duration: 0.2 });
      sichtbar = false;
    };
    const druck = () => gsap.to(r, { scale: 0.8, duration: 0.15 });
    const los = () => gsap.to(r, { scale: 1, duration: 0.3 });

    window.addEventListener('pointermove', bewegen, { passive: true });
    window.addEventListener('scroll', pruefenPlanen, { passive: true });
    document.addEventListener('pointerleave', raus);
    window.addEventListener('pointerdown', druck);
    window.addEventListener('pointerup', los);
    return () => {
      html.classList.remove('cursor-aktiv');
      window.removeEventListener('pointermove', bewegen);
      window.removeEventListener('scroll', pruefenPlanen);
      document.removeEventListener('pointerleave', raus);
      window.removeEventListener('pointerdown', druck);
      window.removeEventListener('pointerup', los);
    };
  }, []);

  // Beide Elemente sind immer da, aber unsichtbar, bis sich die Maus bewegt
  return (
    <div ref={huelle} aria-hidden="true" className="invisible [.cursor-aktiv_&]:visible">
      <div ref={punkt} className="cursor-punkt pointer-events-none fixed top-0 left-0 z-[95] h-2 w-2 bg-eis transition-colors duration-200" />
      <div
        ref={rahmen}
        className="cursor-rahmen pointer-events-none fixed top-0 left-0 z-[95] flex items-center justify-center border border-eis text-schwarz transition-[width,height,background-color,border-color] duration-300 ease-[var(--ease-raus)]"
      >
        <span className="label whitespace-nowrap px-3">{text}</span>
      </div>
    </div>
  );
}
