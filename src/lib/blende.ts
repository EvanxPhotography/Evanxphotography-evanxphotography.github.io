/* Geometrie einer Kamerablende (Irisblende).
 *
 * Die Öffnung ist ein regelmässiges Vieleck. Jede Lamelle liegt zwischen einer Kante
 * dieses Vielecks und der Verlängerung der vorherigen Kante und wird am Aussenkreis
 * abgeschnitten. Wird die Öffnung grösser, drehen sich die Lamellen etwas mit, wie bei
 * einem echten Objektiv.
 *
 * Wird vom SVG (components/Blende.tsx) und vom 3D-Objekt im Hero benutzt. */

export type Punkt = [number, number];

export type BlendenOptionen = {
  /** Anzahl Lamellen */
  lamellen?: number;
  /** Öffnung von 0 (fast zu) bis 1 (ganz offen) */
  offen: number;
  /** Radius des Aussenkreises */
  radius?: number;
  /** zusätzliche Drehung in Radiant */
  drehung?: number;
};

const KREIS_SCHRITTE = 96;

/** Vielecke der Lamellen, bereits auf den Aussenkreis zugeschnitten */
export function blendenLamellen({ lamellen = 8, offen, radius = 100, drehung = 0 }: BlendenOptionen): Punkt[][] {
  const n = lamellen;
  // Umkreisradius der Öffnung: zwischen 4 % und 86 % des Aussenradius
  const rho = radius * (0.04 + 0.82 * Math.min(1, Math.max(0, offen)));
  const dreh = drehung + offen * 0.9;
  const ecken: Punkt[] = Array.from({ length: n }, (_, k) => {
    const w = (k / n) * Math.PI * 2 + dreh;
    return [rho * Math.cos(w), rho * Math.sin(w)];
  });
  const weit = radius * 4;
  const kreis = kreisVieleck(radius * 1.001);

  return ecken.map((v, k) => {
    const naechste = ecken[(k + 1) % n];
    const vorherige = ecken[(k - 1 + n) % n];
    const richtung = einheit(sub(naechste, v));
    const richtungVorher = einheit(sub(v, vorherige));
    const lamelle: Punkt[] = [
      v,
      naechste,
      add(naechste, mul(richtung, weit)),
      add(v, mul(richtungVorher, weit)),
    ];
    return zuschneiden(lamelle, kreis);
  });
}

/** Die Öffnung selbst (für eine Füllung dahinter) */
export function blendenOeffnung({ lamellen = 8, offen, radius = 100, drehung = 0 }: BlendenOptionen): Punkt[] {
  const rho = radius * (0.04 + 0.82 * Math.min(1, Math.max(0, offen)));
  const dreh = drehung + offen * 0.9;
  return Array.from({ length: lamellen }, (_, k) => {
    const w = (k / lamellen) * Math.PI * 2 + dreh;
    return [rho * Math.cos(w), rho * Math.sin(w)] as Punkt;
  });
}

/** Vieleck als SVG-Pfad */
export const alsPfad = (p: Punkt[]) =>
  p.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join('') + 'Z';

// ---------------------------------------------------------------- Vektoren

const add = (a: Punkt, b: Punkt): Punkt => [a[0] + b[0], a[1] + b[1]];
const sub = (a: Punkt, b: Punkt): Punkt => [a[0] - b[0], a[1] - b[1]];
const mul = (a: Punkt, s: number): Punkt => [a[0] * s, a[1] * s];
const einheit = (a: Punkt): Punkt => {
  const l = Math.hypot(a[0], a[1]) || 1;
  return [a[0] / l, a[1] / l];
};

function kreisVieleck(r: number): Punkt[] {
  return Array.from({ length: KREIS_SCHRITTE }, (_, i) => {
    const w = (i / KREIS_SCHRITTE) * Math.PI * 2;
    return [r * Math.cos(w), r * Math.sin(w)] as Punkt;
  });
}

// Sutherland-Hodgman: Vieleck an einem konvexen Vieleck (gegen den Uhrzeigersinn) zuschneiden
function zuschneiden(vieleck: Punkt[], schnitt: Punkt[]): Punkt[] {
  let ausgabe = vieleck;
  for (let i = 0; i < schnitt.length && ausgabe.length; i++) {
    const a = schnitt[i];
    const b = schnitt[(i + 1) % schnitt.length];
    const innen = (p: Punkt) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) >= 0;
    const eingabe = ausgabe;
    ausgabe = [];
    for (let j = 0; j < eingabe.length; j++) {
      const p = eingabe[j];
      const q = eingabe[(j + 1) % eingabe.length];
      const pi = innen(p), qi = innen(q);
      if (pi) ausgabe.push(p);
      if (pi !== qi) ausgabe.push(schnittpunkt(p, q, a, b));
    }
  }
  return ausgabe;
}

function schnittpunkt(p: Punkt, q: Punkt, a: Punkt, b: Punkt): Punkt {
  const d1 = sub(q, p), d2 = sub(b, a);
  const nenner = d1[0] * d2[1] - d1[1] * d2[0] || 1e-9;
  const t = ((a[0] - p[0]) * d2[1] - (a[1] - p[1]) * d2[0]) / nenner;
  return add(p, mul(d1, t));
}
