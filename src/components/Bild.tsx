/* Ein Foto mit AVIF/WebP in mehreren Breiten.
 * - Feste Seitenverhältnisse (width/height) gegen Layout-Sprünge
 * - Grundfarbe des Bildes als Hintergrund, bis es geladen ist
 * - Lazy Loading, ausser eager=true (nur für das erste sichtbare Bild einer Seite)
 */

import { useEffect, useRef, type CSSProperties } from 'react';
import { srcset, bildUrl, type Bild as BildDaten } from '../data';

type Props = {
  bild: BildDaten;
  /** sizes-Attribut, z. B. "(min-width: 768px) 50vw, 100vw" */
  sizes: string;
  eager?: boolean;
  className?: string;
  imgClassName?: string;
  /** Bildausschnitt bei object-fit: cover, z. B. "50% 30%" */
  ausschnitt?: string;
  style?: CSSProperties;
  /** Seitenverhältnis des Rahmens erzwingen (sonst das des Bildes) */
  verhaeltnis?: string;
  /** leerer Alt-Text, wenn das Bild nur Schmuck ist */
  dekorativ?: boolean;
};

export default function Bild({ bild, sizes, eager, className = '', imgClassName = '', ausschnitt, style, verhaeltnis, dekorativ }: Props) {
  const img = useRef<HTMLImageElement>(null);

  // Bild kann schon vor dem Hydrieren fertig geladen sein: dann gleich sichtbar machen
  useEffect(() => {
    const el = img.current;
    if (!el) return;
    const fertig = () => el.classList.add('geladen');
    if (el.complete && el.naturalWidth) fertig();
    else el.addEventListener('load', fertig, { once: true });
    return () => el.removeEventListener('load', fertig);
  }, [bild.key]);

  return (
    <picture
      className={`bild ${className}`}
      style={{ backgroundColor: bild.farbe, aspectRatio: verhaeltnis ?? `${bild.breite} / ${bild.hoehe}`, display: 'block', ...style }}
    >
      <source type="image/avif" srcSet={srcset(bild, 'avif')} sizes={sizes} />
      <source type="image/webp" srcSet={srcset(bild, 'webp')} sizes={sizes} />
      <img
        ref={img}
        src={bildUrl(bild, 1280)}
        width={bild.breite}
        height={bild.hoehe}
        alt={dekorativ ? '' : bild.alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding={eager ? 'sync' : 'async'}
        fetchPriority={eager ? 'high' : undefined}
        className={imgClassName}
        style={ausschnitt ? { objectPosition: ausschnitt } : undefined}
        draggable={false}
      />
    </picture>
  );
}

/** Belichtungsdaten als technische Zeile, z. B. "200 MM · F/4.5 · 1/250 S · ISO 200" */
export function Belichtung({ bild, className = '' }: { bild: BildDaten; className?: string }) {
  const b = bild.belichtung;
  if (!b) return null;
  const teile = [b.brennweite, b.blende, b.zeit, b.iso].filter(Boolean);
  return (
    <span className={`label ${className}`}>
      <span className="sr-only">Aufnahmedaten: </span>
      {teile.join(' · ')}
      {b.uhrzeit && <span> · {b.uhrzeit}</span>}
    </span>
  );
}
