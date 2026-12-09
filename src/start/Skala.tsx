/* Blendenskala rund um die SVG-Blende im Hero (Ersatz für das 3D-Objekt).
 * Gleiche Masse wie die Skala in components/Blende.tsx (viewBox ±136, Blende r = 100),
 * aber die aktuelle Blende wird hervorgehoben und lässt sich von aussen umschalten:
 * Die Werte tragen data-stufe; aktiv ist der mit data-aktiv. */

import { STUFEN } from '../three/zustand';

const R = 100;
// Gerundet: Node und Browser rechnen cos/sin in der letzten Stelle unterschiedlich (Hydrierung)
const r2 = (x: number) => Math.round(x * 100) / 100;

export default function Skala({ aktiv, className = '' }: { aktiv: number; className?: string }) {
  const striche = Array.from({ length: 72 }, (_, i) => {
    const w = (i / 72) * Math.PI * 2;
    const lang = i % 6 === 0;
    const r1 = R + 10, ra = R + (lang ? 20 : 15);
    return (
      <line
        key={i}
        x1={r2(r1 * Math.cos(w))}
        y1={r2(r1 * Math.sin(w))}
        x2={r2(ra * Math.cos(w))}
        y2={r2(ra * Math.sin(w))}
        stroke={lang ? '#f4f5f7' : 'rgba(244,245,247,.4)'}
        strokeWidth={lang ? 1.2 : 0.75}
      />
    );
  });
  const werte = STUFEN.map((b, i) => {
    const w = (-150 + i * (120 / (STUFEN.length - 1))) * (Math.PI / 180);
    const r = R + 29;
    const x = r2(r * Math.cos(w)), y = r2(r * Math.sin(w));
    return (
      <text
        key={b}
        data-stufe={i}
        data-aktiv={i === aktiv ? '' : undefined}
        x={x}
        y={y}
        fontFamily="var(--font-mono)"
        fontSize="8.5"
        textAnchor="middle"
        dominantBaseline="middle"
        transform={`rotate(${r2((w * 180) / Math.PI + 90)} ${x} ${y})`}
      >
        {b}
      </text>
    );
  });
  return (
    <svg
      viewBox="-136 -136 272 272"
      className={`[&_text]:fill-weiss [&_text]:transition-[fill] [&_text]:duration-200 [&_text[data-aktiv]]:fill-eis ${className}`}
      aria-hidden="true"
      focusable="false"
    >
      {striche}
      {werte}
    </svg>
  );
}
