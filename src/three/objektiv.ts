/* Bauteile des 3D-Objektivs: Fassung, Griffring, Blendenring mit Skala,
 * Lamellen (aus lib/blende.ts, jedes Bild neu extrudiert) und eine eigene
 * Studio-Umgebung für die Spiegelungen (ohne HDR-Download).
 *
 * Masse in Szenen-Einheiten: Lamellen-Radius = 1, Objektiv-Achse = z, vorne = +z. */

import * as THREE from 'three';
import { blendenLamellen, type Punkt } from '../lib/blende';
import { STUFEN } from './zustand';

export const LAMELLEN = 8;

const EIS = '#89cff0';

// ---------------------------------------------------------------- Fassung

/** Profil der Fassung (Radius, z), von hinten innen nach aussen, vorne und zurück in die Bohrung.
 *  Kleine Fasen an den Kanten fangen Licht wie gefrästes Metall. */
const PROFIL: [number, number][] = [
  [1.02, -1.12],
  [1.17, -1.12],
  [1.19, -1.1],
  [1.19, -1.0],
  [1.27, -0.97],
  [1.38, -0.92],
  [1.4, -0.88],
  [1.4, -0.42],
  [1.45, -0.41],
  [1.48, -0.38],
  [1.48, -0.07],
  [1.465, -0.045],
  [1.44, -0.035],
  [1.2, -0.035],
  [1.18, -0.02],
  [1.15, 0.08],
  [1.12, 0.1],
  [1.03, 0.1],
];

/** Innenseite (Lippe und Bohrung): schwarz eloxiert wie bei echten Objektiven */
const PROFIL_INNEN: [number, number][] = [
  [1.03, 0.1],
  [1.0, 0.085],
  [0.995, 0.03],
  [1.0, -1.12],
  [1.02, -1.12],
];

export function fassungGeometrie(innen = false) {
  const g = new THREE.LatheGeometry(
    (innen ? PROFIL_INNEN : PROFIL).map(([r, z]) => new THREE.Vector2(r, z)),
    160,
  );
  // Lathe dreht um y; wir brauchen die Achse z
  g.rotateX(Math.PI / 2);
  return g;
}

/** Griffring mit Rillen (Zahnprofil, extrudiert) */
export function griffGeometrie() {
  const zaehne = 96;
  const form = new THREE.Shape();
  for (let i = 0; i < zaehne; i++) {
    // Trapezzahn: aussen schmaler als innen
    const w0 = (i / zaehne) * Math.PI * 2;
    const s = (Math.PI * 2) / zaehne;
    const punkte: [number, number][] = [
      [1.5, w0],
      [1.53, w0 + s * 0.2],
      [1.53, w0 + s * 0.55],
      [1.5, w0 + s * 0.75],
    ];
    punkte.forEach(([r, w], j) => {
      const x = r * Math.cos(w), y = r * Math.sin(w);
      if (i === 0 && j === 0) form.moveTo(x, y);
      else form.lineTo(x, y);
    });
  }
  form.closePath();
  const loch = new THREE.Path();
  loch.absarc(0, 0, 1.395, 0, Math.PI * 2, true);
  form.holes.push(loch);
  const g = new THREE.ExtrudeGeometry(form, { depth: 0.4, bevelEnabled: false, curveSegments: 96 });
  g.translate(0, 0, -0.85);
  return g;
}

/** Schmaler hellblauer Ring auf der Fassung */
export function ringGeometrie() {
  const g = new THREE.CylinderGeometry(1.487, 1.487, 0.05, 160, 1, true);
  g.rotateX(Math.PI / 2);
  g.translate(0, 0, -0.1);
  return g;
}

// ---------------------------------------------------------------- Blendenring mit Skala

const SKALA_INNEN = 1.2;
const SKALA_AUSSEN = 1.44;

export function skalaGeometrie() {
  const g = new THREE.RingGeometry(SKALA_INNEN, SKALA_AUSSEN, 160, 1);
  g.translate(0, 0, -0.028);
  return g;
}

/** Textur für den Blendenring. zeichnen(stufe) hebt die aktuelle Blende hellblau hervor. */
export function skalaTextur(maxAnisotropie: number) {
  const G = 1024;
  const leinwand = document.createElement('canvas');
  leinwand.width = leinwand.height = G;
  const c = leinwand.getContext('2d')!;
  const textur = new THREE.CanvasTexture(leinwand);
  textur.colorSpace = THREE.SRGBColorSpace;
  textur.anisotropy = Math.min(8, maxAnisotropie);

  // Weltkoordinaten (Radius, Winkel gegen den Uhrzeigersinn) → Leinwand
  const m = G / 2 / SKALA_AUSSEN;
  const pt = (r: number, w: number): [number, number] => [G / 2 + r * m * Math.cos(w), G / 2 - r * m * Math.sin(w)];

  // Text entlang eines Bogens; oben im Uhrzeigersinn lesbar, unten gegen ihn
  function bogenText(text: string, r: number, mitte: number, oben: boolean, farbe: string) {
    c.fillStyle = farbe;
    const abstand = 0.12; // Laufweite in em
    const breiten = [...text].map((z) => c.measureText(z).width + abstand * 26);
    const gesamt = breiten.reduce((a, b) => a + b, 0) / (r * m);
    let w = oben ? mitte + gesamt / 2 : mitte - gesamt / 2;
    [...text].forEach((z, i) => {
      const dw = breiten[i] / (r * m);
      const wz = oben ? w - dw / 2 : w + dw / 2;
      const [x, y] = pt(r, wz);
      c.save();
      c.translate(x, y);
      c.rotate(oben ? -wz + Math.PI / 2 : -wz - Math.PI / 2);
      c.fillText(z, 0, 0);
      c.restore();
      w = oben ? w - dw : w + dw;
    });
  }

  function zeichnen(stufe: number) {
    c.fillStyle = '#0d1014';
    c.fillRect(0, 0, G, G);
    c.textAlign = 'center';
    c.textBaseline = 'middle';

    // Teilstriche rundherum
    for (let i = 0; i < 144; i++) {
      const w = (i / 144) * Math.PI * 2;
      const lang = i % 6 === 0;
      const [x1, y1] = pt(SKALA_AUSSEN - 0.012, w);
      const [x2, y2] = pt(SKALA_AUSSEN - (lang ? 0.06 : 0.035), w);
      c.strokeStyle = lang ? 'rgba(244,245,247,0.85)' : 'rgba(244,245,247,0.35)';
      c.lineWidth = lang ? 3 : 2;
      c.beginPath();
      c.moveTo(x1, y1);
      c.lineTo(x2, y2);
      c.stroke();
    }

    // Blendenwerte im oberen Bogen
    c.font = '500 30px "IBM Plex Mono", ui-monospace, monospace';
    STUFEN.forEach((b, i) => {
      const w = ((150 - i * (120 / (STUFEN.length - 1))) * Math.PI) / 180;
      const aktiv = i === stufe;
      bogenText(b, 1.3, w, true, aktiv ? EIS : 'rgba(244,245,247,0.8)');
      if (aktiv) {
        // kleine Marke über dem aktiven Wert
        const [x, y] = pt(1.235, w);
        c.fillStyle = EIS;
        c.beginPath();
        c.arc(x, y, 5, 0, Math.PI * 2);
        c.fill();
      }
    });

    // Marke im unteren Bogen
    c.font = '500 26px "IBM Plex Mono", ui-monospace, monospace';
    bogenText('EVANXPHOTOGRAPHY', 1.3, -Math.PI / 2, false, 'rgba(244,245,247,0.7)');
    textur.needsUpdate = true;
  }

  return { textur, zeichnen };
}

// ---------------------------------------------------------------- Lamellen

const MAX_PUNKTE = 128;
const DICKE = 0.012;
const NEIGUNG = 0.085; // jede Lamelle ist leicht geneigt, so sieht man die Überlappung

/** Ein Puffer für alle Lamellen zusammen (ein Draw-Call). Inhalt kommt aus lamellenSetzen(). */
export function lamellenGeometrie() {
  const maxEcken = LAMELLEN * ((MAX_PUNKTE - 2) * 6 + MAX_PUNKTE * 6);
  const g = new THREE.BufferGeometry();
  const pos = new THREE.BufferAttribute(new Float32Array(maxEcken * 3), 3).setUsage(THREE.DynamicDrawUsage);
  const nor = new THREE.BufferAttribute(new Float32Array(maxEcken * 3), 3).setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('position', pos);
  g.setAttribute('normal', nor);
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1.2);
  g.setDrawRange(0, 0);
  return g;
}

const flaeche = (p: Punkt[]) => {
  let a = 0;
  for (let i = 0; i < p.length; i++) {
    const [x1, y1] = p[i], [x2, y2] = p[(i + 1) % p.length];
    a += x1 * y2 - x2 * y1;
  }
  return a / 2;
};

/** Lamellen für eine Öffnung neu berechnen und in den Puffer schreiben */
export function lamellenSetzen(g: THREE.BufferGeometry, offen: number, drehung: number) {
  const teile = blendenLamellen({ lamellen: LAMELLEN, offen, radius: 1, drehung });
  const posA = g.getAttribute('position') as THREE.BufferAttribute;
  const norA = g.getAttribute('normal') as THREE.BufferAttribute;
  const pos = posA.array as Float32Array;
  const nor = norA.array as Float32Array;
  let n = 0;
  const ecke = (x: number, y: number, z: number, nx: number, ny: number, nz: number) => {
    const i = n * 3;
    pos[i] = x;
    pos[i + 1] = y;
    pos[i + 2] = z;
    nor[i] = nx;
    nor[i + 1] = ny;
    nor[i + 2] = nz;
    n++;
  };

  for (let k = 0; k < teile.length; k++) {
    let p = teile[k];
    if (p.length < 3) continue;
    if (p.length > MAX_PUNKTE) p = p.slice(0, MAX_PUNKTE);
    if (flaeche(p) < 0) p = [...p].reverse();

    // Ebene z = a·x + b·y, entlang der Tangente am Schwerpunkt geneigt
    let sx = 0, sy = 0;
    for (const [x, y] of p) {
      sx += x;
      sy += y;
    }
    const phi = Math.atan2(sy, sx);
    const a = -Math.sin(phi) * NEIGUNG, b = Math.cos(phi) * NEIGUNG;
    const l = Math.hypot(a, b, 1);
    const nx = -a / l, ny = -b / l, nz = 1 / l;
    const z = (x: number, y: number) => a * x + b * y;

    // Vorderseite (Fächer) und Rückseite
    for (let i = 1; i < p.length - 1; i++) {
      const [x0, y0] = p[0], [x1, y1] = p[i], [x2, y2] = p[i + 1];
      ecke(x0, y0, z(x0, y0) + DICKE, nx, ny, nz);
      ecke(x1, y1, z(x1, y1) + DICKE, nx, ny, nz);
      ecke(x2, y2, z(x2, y2) + DICKE, nx, ny, nz);
      ecke(x0, y0, z(x0, y0), -nx, -ny, -nz);
      ecke(x2, y2, z(x2, y2), -nx, -ny, -nz);
      ecke(x1, y1, z(x1, y1), -nx, -ny, -nz);
    }
    // Kanten
    for (let i = 0; i < p.length; i++) {
      const [x1, y1] = p[i], [x2, y2] = p[(i + 1) % p.length];
      const dl = Math.hypot(x2 - x1, y2 - y1) || 1;
      const ex = (y2 - y1) / dl, ey = -(x2 - x1) / dl;
      const z1 = z(x1, y1), z2 = z(x2, y2);
      ecke(x1, y1, z1, ex, ey, 0);
      ecke(x2, y2, z2, ex, ey, 0);
      ecke(x2, y2, z2 + DICKE, ex, ey, 0);
      ecke(x1, y1, z1, ex, ey, 0);
      ecke(x2, y2, z2 + DICKE, ex, ey, 0);
      ecke(x1, y1, z1 + DICKE, ex, ey, 0);
    }
  }

  g.setDrawRange(0, n);
  posA.clearUpdateRanges();
  norA.clearUpdateRanges();
  posA.addUpdateRange(0, n * 3);
  norA.addUpdateRange(0, n * 3);
  posA.needsUpdate = true;
  norA.needsUpdate = true;
}

/** Radius und Drehung der Öffnung (passend zu blendenOeffnung in lib/blende.ts) */
export const oeffnungsRadius = (offen: number) => 0.04 + 0.82 * Math.min(1, Math.max(0, offen));

// ---------------------------------------------------------------- Umgebung

/** Dunkles Fotostudio mit Lichtflächen: weisse Softbox oben, weisser Streifen rechts,
 *  hellblaue Streifen links und unten. Wird einmal zu einer Umgebungstextur gerechnet. */
export function studioUmgebung(renderer: THREE.WebGLRenderer) {
  const szene = new THREE.Scene();
  szene.background = new THREE.Color('#020304');
  const teile: { g: THREE.BufferGeometry; m: THREE.Material }[] = [];
  const licht = (b: number, h: number, farbe: string, staerke: number, x: number, y: number, z: number) => {
    const g = new THREE.PlaneGeometry(b, h);
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(farbe).multiplyScalar(staerke), side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 0, 0);
    szene.add(mesh);
    teile.push({ g, m });
  };
  licht(9, 2.4, '#ffffff', 3, 0, 6, 3); // Softbox oben
  licht(0.7, 9, '#ffffff', 6, 6, 0.5, 2.5); // Streifen rechts
  licht(0.5, 9, EIS, 2.4, -6, 0, 2); // Eis links
  licht(10, 0.35, EIS, 2.2, 0, -5, 3.5); // Eis unten vorne
  licht(2.5, 2.5, '#ffffff', 0.8, -2, 2, -6); // schwach von hinten

  const pmrem = new THREE.PMREMGenerator(renderer);
  const ziel = pmrem.fromScene(szene, 0.03);
  pmrem.dispose();
  teile.forEach(({ g, m }) => {
    g.dispose();
    m.dispose();
  });
  return ziel;
}
