/* Gemeinsamer Zustand zwischen Hero (DOM, GSAP) und 3D-Szene.
 * Bewusst ohne Import von three: Diese Datei landet im normalen Bundle,
 * die eigentliche Szene (BlendeSzene.tsx) wird erst bei Bedarf nachgeladen. */

export type BlendenZustand = {
  /** Öffnung 0 (zu) bis 1 (ganz offen) */
  offen: number;
  /** Drehung der Lamellen in Radiant */
  drehung: number;
  /** Mausposition -1 … 1 (0 = Mitte) */
  zeigerX: number;
  zeigerY: number;
};

// ---------------------------------------------------------------- Blendenreihe

/** Ganze Blendenstufen, wie sie auf dem Blendenring stehen (offen → zu) */
export const STUFEN = ['1.4', '2', '2.8', '4', '5.6', '8', '11', '16', '22'];

/** Drittelstufen, wie sie eine Kamera im Display anzeigt (f/1.4 … f/22) */
const DRITTEL = ['1.4', '1.6', '1.8', '2', '2.2', '2.5', '2.8', '3.2', '3.5', '4', '4.5', '5', '5.6', '6.3', '7.1', '8', '9', '10', '11', '13', '14', '16', '18', '20', '22'];

const begrenzt = (x: number) => Math.min(1, Math.max(0, x));

/** Blendenzahl zur Öffnung (1 = f/1.4, 0 = f/22), auf Drittelstufen gerundet */
export const blendenzahl = (offen: number) => DRITTEL[Math.round((1 - begrenzt(offen)) * (DRITTEL.length - 1))];

/** Index der nächsten ganzen Stufe in STUFEN */
export const stufeVon = (offen: number) => Math.round((1 - begrenzt(offen)) * (STUFEN.length - 1));

// ---------------------------------------------------------------- Prüfung

/** Darf das 3D-Objekt geladen werden? Nur im Browser aufrufen (in einem Effekt). */
export function kann3D() {
  if (typeof window === 'undefined') return false;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; hardwareConcurrency?: number };
  if (nav.connection?.saveData) return false;
  if ((nav.hardwareConcurrency ?? 8) < 4) return false;
  return webglDa();
}

/** WebGL kurz testen und den Test-Kontext gleich wieder freigeben */
function webglDa() {
  try {
    const c = document.createElement('canvas');
    const gl = (c.getContext('webgl2') ?? c.getContext('webgl')) as WebGLRenderingContext | null;
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}
