/* Alle Seiten der Website. Pfade enden mit "/", weil GitHub Pages jede Seite als
 * Ordner mit index.html ausliefert (z. B. /projekte/felix-jaehn/index.html). */

import { Route, Routes } from 'react-router';
import Layout from './Layout';
import Start from './seiten/Start';
import Projekte from './seiten/Projekte';
import Projekt from './seiten/Projekt';
import Bilder from './seiten/Bilder';
import UeberMich from './seiten/UeberMich';
import Kontakt from './seiten/Kontakt';
import Impressum from './seiten/Impressum';
import Datenschutz from './seiten/Datenschutz';
import Danke from './seiten/Danke';
import NichtGefunden from './seiten/NichtGefunden';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Start />} />
        <Route path="projekte" element={<Projekte />} />
        <Route path="projekte/:slug" element={<Projekt />} />
        <Route path="bilder" element={<Bilder />} />
        <Route path="ueber-mich" element={<UeberMich />} />
        <Route path="kontakt" element={<Kontakt />} />
        <Route path="impressum" element={<Impressum />} />
        <Route path="datenschutz" element={<Datenschutz />} />
        <Route path="danke" element={<Danke />} />
        <Route path="*" element={<NichtGefunden />} />
      </Route>
    </Routes>
  );
}
