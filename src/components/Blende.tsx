/* Kamerablende als SVG.
 * Wird in der Ladeanimation und als Ersatz für das 3D-Objekt verwendet
 * (ohne WebGL, mit "weniger Bewegung" oder auf schwachen Geräten).
 *
 * Die Öffnung lässt sich von aussen ändern, ohne dass React neu rendert:
 *   const ref = useRef<BlendeSteuerung>(null);  ref.current.setzen(0.6)
 */

import { useImperativeHandle, useRef, type Ref } from 'react';
import { blendenLamellen, blendenOeffnung, alsPfad } from '../lib/blende';

export type BlendeSteuerung = { setzen: (offen: number, drehung?: number) => void };

type Props = {
  offen?: number;
  lamellen?: number;
  /** Blendenskala aussen herum (f/1.4 bis f/22) */
  skala?: boolean;
  className?: string;
  ref?: Ref<BlendeSteuerung>;
  /** Farbe der Öffnung (Licht, das durchscheint) */
  licht?: string;
  /** hervorgehobener Blendenwert auf der Skala */
  aktiv?: string;
};

const R = 100;
// echte Blendenreihe, wie sie auf Objektiven steht
const BLENDENREIHE = ['1.4', '2', '2.8', '4', '5.6', '8', '11', '16', '22'];
const TOENE = ['#1b2129', '#232b35', '#2b3440', '#1f262f'];
// Node (Vorrendern) und Browser rechnen Math.cos/sin in der letzten Stelle verschieden.
// Gerundet sind Server-HTML und Browser gleich.
const r2 = (v: number) => Math.round(v * 100) / 100;

export default function Blende({ offen = 0.5, lamellen = 8, skala = false, className, ref, licht = 'var(--color-eis)', aktiv = '2.8' }: Props) {
  const pfade = useRef<(SVGPathElement | null)[]>([]);
  const loch = useRef<SVGPathElement>(null);

  useImperativeHandle(ref, () => ({
    setzen(o: number, d = 0) {
      const teile = blendenLamellen({ lamellen, offen: o, radius: R, drehung: d });
      teile.forEach((t, i) => pfade.current[i]?.setAttribute('d', alsPfad(t)));
      loch.current?.setAttribute('d', alsPfad(blendenOeffnung({ lamellen, offen: o, radius: R, drehung: d })));
    },
  }));

  const start = blendenLamellen({ lamellen, offen, radius: R });
  const startLoch = blendenOeffnung({ lamellen, offen, radius: R });
  const rand = skala ? 136 : 106;

  return (
    <svg viewBox={`${-rand} ${-rand} ${rand * 2} ${rand * 2}`} className={className} aria-hidden="true" focusable="false">
      {/* Licht hinter der Blende */}
      <circle r={R} fill="#0a0a0a" />
      <path ref={loch} d={alsPfad(startLoch)} fill={licht} suppressHydrationWarning />
      {start.map((t, i) => (
        <path
          key={i}
          ref={(el) => {
            pfade.current[i] = el;
          }}
          d={alsPfad(t)}
          fill={TOENE[i % TOENE.length]}
          stroke="#0a0a0a"
          strokeWidth={1.2}
          strokeLinejoin="round"
          suppressHydrationWarning
        />
      ))}
      {/* Fassung */}
      <circle r={R + 1.5} fill="none" stroke="#f4f5f7" strokeWidth={1.5} />
      <circle r={R + 5} fill="none" stroke="rgba(244,245,247,.25)" strokeWidth={0.75} />
      {skala && <Skala aktiv={aktiv} />}
    </svg>
  );
}

function Skala({ aktiv }: { aktiv: string }) {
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
  // Blendenwerte oben im Bogen verteilt
  const werte = BLENDENREIHE.map((b, i) => {
    const w = (-150 + i * (120 / (BLENDENREIHE.length - 1))) * (Math.PI / 180);
    const r = R + 29;
    const x = r2(r * Math.cos(w)), y = r2(r * Math.sin(w));
    return (
      <text
        key={b}
        x={x}
        y={y}
        fill={b === aktiv ? 'var(--color-eis)' : '#f4f5f7'}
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
    <g>
      {striche}
      {werte}
    </g>
  );
}
