/* Startseite: Hero mit 3D-Blende, Laufschrift, Profil, Projekte (horizontal),
 * Lieblingsbilder und Ablauf. Die Teile liegen in src/start/, das 3D-Objekt in src/three/. */

import Hero from '../start/Hero';
import Band from '../start/Band';
import Profil from '../start/Profil';
import ProjektStrecke from '../start/ProjektStrecke';
import Auswahl from '../start/Auswahl';
import Ablauf from '../start/Ablauf';

export default function Start() {
  return (
    <>
      <Hero />
      <Band />
      <Profil />
      <ProjektStrecke />
      <Auswahl />
      <Ablauf />
    </>
  );
}
