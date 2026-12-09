/* 3D-Kamerablende für den Hero (eigenes Chunk, wird per React.lazy nachgeladen).
 *
 * Liest Öffnung, Drehung und Mausposition jedes Bild aus einem gemeinsamen Ref
 * (zustand), das der Hero mit GSAP/ScrollTrigger setzt. React rendert dabei nicht neu.
 * Ist der Hero nicht sichtbar, steht die Renderschleife still (frameloop "never"). */

import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { BlendenZustand } from './zustand';
import {
  fassungGeometrie,
  griffGeometrie,
  ringGeometrie,
  skalaGeometrie,
  skalaTextur,
  lamellenGeometrie,
  lamellenSetzen,
  oeffnungsRadius,
  studioUmgebung,
  LAMELLEN,
} from './objektiv';

type Props = {
  zustand: RefObject<BlendenZustand>;
  /** false = nicht rendern (Hero ausserhalb des Bildschirms) */
  aktiv: boolean;
  schmal: boolean;
  /** erstes Bild ist gerendert: Ersatz-SVG kann ausblenden */
  onBereit: () => void;
  /** WebGL-Kontext verloren: zurück zum SVG */
  onVerloren: () => void;
};

export default function BlendeSzene({ zustand, aktiv, schmal, onBereit, onVerloren }: Props) {
  return (
    <Canvas
      frameloop={aktiv ? 'always' : 'never'}
      dpr={schmal ? [1, 1.5] : [1, 1.75]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', stencil: false }}
      camera={{ fov: 28, position: [0, 0, 7.6], near: 0.1, far: 40 }}
      style={{ pointerEvents: 'none' }}
      aria-hidden="true"
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.toneMappingExposure = 1.05;
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
          onVerloren();
        });
      }}
    >
      <Umgebung />
      <directionalLight position={[3, 4, 6]} intensity={1.4} />
      <directionalLight position={[-4, -2, 3]} intensity={0.5} color="#89cff0" />
      <Objektiv zustand={zustand} onBereit={onBereit} />
    </Canvas>
  );
}

/** Eigene Studio-Umgebung für die Spiegelungen im Metall */
function Umgebung() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    const ziel = studioUmgebung(gl);
    scene.environment = ziel.texture;
    return () => {
      scene.environment = null;
      ziel.dispose();
    };
  }, [gl, scene]);
  return null;
}

// Grundhaltung: leicht von rechts unten gesehen, damit die Tiefe der Fassung sichtbar ist
const BASIS_X = 0.16;
const BASIS_Y = -0.46;

function Objektiv({ zustand, onBereit }: { zustand: RefObject<BlendenZustand>; onBereit: () => void }) {
  const gruppe = useRef<THREE.Group>(null);
  const licht = useRef<THREE.Mesh>(null);
  const gl = useThree((s) => s.gl);

  const teile = useMemo(() => {
    const skala = skalaTextur(gl.capabilities.getMaxAnisotropy());
    return {
      fassung: fassungGeometrie(),
      bohrung: fassungGeometrie(true),
      griff: griffGeometrie(),
      ring: ringGeometrie(),
      skalaGeo: skalaGeometrie(),
      lamellen: lamellenGeometrie(),
      licht: new THREE.CircleGeometry(1, LAMELLEN),
      grund: new THREE.CircleGeometry(1.0, 64),
      skala,
      metall: new THREE.MeshStandardMaterial({ color: '#7d8792', metalness: 1, roughness: 0.26 }),
      griffMetall: new THREE.MeshStandardMaterial({ color: '#4a535e', metalness: 0.9, roughness: 0.34 }),
      lamellenMetall: new THREE.MeshStandardMaterial({ color: '#323b45', metalness: 0.9, roughness: 0.34 }),
      eloxiert: new THREE.MeshStandardMaterial({ color: '#0b0d10', metalness: 0.4, roughness: 0.75 }),
      skalaMaterial: new THREE.MeshStandardMaterial({ map: skala.textur, metalness: 0.35, roughness: 0.5 }),
      eisLack: new THREE.MeshStandardMaterial({ color: '#89cff0', emissive: '#89cff0', emissiveIntensity: 0.35, roughness: 0.35, metalness: 0 }),
      // Licht hinter der Öffnung: flache hellblaue Fläche, ohne Glühen
      lichtMaterial: new THREE.MeshBasicMaterial({ color: '#89cff0', toneMapped: false }),
      grundMaterial: new THREE.MeshBasicMaterial({ color: '#050607' }),
    };
  }, [gl]);

  // Aufräumen beim Verlassen der Seite
  useEffect(
    () => () => {
      Object.values(teile).forEach((t) => {
        if (t && typeof t === 'object' && 'dispose' in t && typeof t.dispose === 'function') t.dispose();
      });
      teile.skala.textur.dispose();
    },
    [teile],
  );

  const stand = useRef({ offen: -1, drehung: 0, stufe: -1, rx: BASIS_X, ry: BASIS_Y, bilder: 0 });

  useFrame((state, dt) => {
    const z = zustand.current;
    const s = stand.current;
    const g = gruppe.current;
    if (!z || !g) return;

    // Lamellen nur neu berechnen, wenn sich die Blende bewegt hat
    if (Math.abs(z.offen - s.offen) > 1e-4 || Math.abs(z.drehung - s.drehung) > 1e-4) {
      lamellenSetzen(teile.lamellen, z.offen, z.drehung);
      if (licht.current) {
        licht.current.scale.setScalar(oeffnungsRadius(z.offen) * 1.02);
        licht.current.rotation.z = z.drehung + z.offen * 0.9;
      }
      s.offen = z.offen;
      s.drehung = z.drehung;
      const stufe = Math.round((1 - Math.min(1, Math.max(0, z.offen))) * 8);
      if (stufe !== s.stufe) {
        teile.skala.zeichnen(stufe);
        s.stufe = stufe;
      }
    }

    // Neigung zur Maus, weich nachgezogen; dazu ein ganz leichtes Schweben
    const t = state.clock.elapsedTime;
    const k = 1 - Math.exp(-Math.min(dt, 0.1) * 3.5);
    s.rx += (BASIS_X - z.zeigerY * 0.2 + Math.sin(t * 0.5) * 0.025 - s.rx) * k;
    s.ry += (BASIS_Y + z.zeigerX * 0.28 + Math.cos(t * 0.37) * 0.035 - s.ry) * k;
    g.rotation.set(s.rx, s.ry, z.drehung * 0.18);

    // Kamera wandert ein wenig
    state.camera.position.x = Math.sin(t * 0.21) * 0.1;
    state.camera.position.y = Math.cos(t * 0.17) * 0.07;
    state.camera.lookAt(0, 0, 0);

    if (s.bilder < 3 && ++s.bilder === 3) onBereit();
  });

  return (
    <group ref={gruppe}>
      <mesh geometry={teile.fassung} material={teile.metall} />
      <mesh geometry={teile.bohrung} material={teile.eloxiert} />
      <mesh geometry={teile.griff} material={teile.griffMetall} />
      <mesh geometry={teile.ring} material={teile.eisLack} />
      <mesh geometry={teile.skalaGeo} material={teile.skalaMaterial} />
      <mesh geometry={teile.lamellen} material={teile.lamellenMetall} />
      <mesh ref={licht} geometry={teile.licht} material={teile.lichtMaterial} position-z={-0.08} />
      <mesh geometry={teile.grund} material={teile.grundMaterial} position-z={-0.12} />
    </group>
  );
}
