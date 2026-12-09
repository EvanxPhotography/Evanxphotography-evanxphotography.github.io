# evanxphotography – Website

Quellcode der Website [evanxphotography.com](https://evanxphotography.com) von Evan Winter.

Die Seite ist mit React, TypeScript, Vite und Tailwind CSS gebaut. Beim Bauen wird jede Seite als fertige HTML-Datei vorgerendert, damit sie ohne JavaScript lesbar ist und Suchmaschinen sie finden. Im Browser übernimmt React danach die Seite (Animationen, Seitenübergänge, Formular). Veröffentlicht wird statisch über GitHub Pages.

## Voraussetzungen

- Node.js 24 oder neuer (GitHub baut mit Version 24)
- Die Originalbilder im Ordner `originale/` (nur lokal, siehe unten)

## Befehle

Alle Befehle im Hauptordner ausführen (dort, wo `package.json` liegt).

| Befehl | Was passiert |
| --- | --- |
| `npm install` | Installiert alle Pakete. Einmal nach dem Herunterladen und nach Änderungen an `package.json`. |
| `npm run dev` | Startet die Website lokal unter http://localhost:5180 und lädt bei jeder Änderung neu. |
| `npm run build` | Prüft TypeScript, baut die Website und rendert alle Seiten nach `dist/` vor. Dazu kommen `sitemap.xml`, `robots.txt`, `llms.txt` und die Weiterleitungen der alten Adressen. |
| `npm run preview` | Zeigt den fertigen Build aus `dist/` lokal an. |
| `npm run bilder` | Macht aus den Originalen in `originale/` die Web-Bilder (AVIF und WebP in drei Breiten, Vorschaubilder für Social Media) und schreibt `src/data/bilder.json`. Verarbeitet nur neue oder geänderte Bilder. `npm run bilder -- --alle` rechnet alle neu. |
| `node scripts/favicon.mjs` | Erzeugt das Favicon (kleine Blende) neu. Nur nötig, wenn das Zeichen geändert werden soll. |

## Ordnerstruktur

```
.
├── .github/workflows/    deploy.yml: baut und veröffentlicht die Website bei jedem Push
├── index.html            HTML-Vorlage; hier werden beim Build Kopf und Seiteninhalt eingesetzt
├── vite.config.ts        Einstellungen für Vite (Basis-Pfad, Plugins)
├── tsconfig.json         Einstellungen für TypeScript
├── package.json          Pakete und Befehle
├── originale/            Originalbilder (kommt nicht ins Repository)
├── public/               Wird unverändert nach dist/ kopiert
├── scripts/              Hilfsskripte für Bilder, Favicon und Vorrendern
└── src/                  Quellcode der Website
```

### public/

- `fotos/<ordner>/` – fertige Web-Bilder, erzeugt von `npm run bilder`. Nicht von Hand ändern.
- `og/` – Vorschaubilder (1200 × 630) für Messenger und Social Media, ebenfalls von `npm run bilder`.
- `CNAME` – die eigene Domain evanxphotography.com für GitHub Pages.
- `.nojekyll` – sagt GitHub Pages, dass es die Dateien nicht selbst umbauen soll.
- `favicon.svg`, `favicon.ico`, `favicon-32.png`, `apple-touch-icon.png` – Website-Symbol, erzeugt von `scripts/favicon.mjs`.

### scripts/

- `bilder.mjs` – bereitet die Bilder vor (siehe `npm run bilder`). Entfernt dabei alle Metadaten inklusive GPS und schreibt nur Urheber und Copyright neu. Liest Blende, Belichtungszeit, ISO, Brennweite und Uhrzeit aus den Originalen für die Bildangaben auf der Website.
- `prerender.mjs` – letzter Schritt von `npm run build`: schreibt jede Seite als HTML-Datei, dazu Sitemap, `robots.txt`, `llms.txt` (Kurzfassung für KI-Suchen) und Weiterleitungen.
- `favicon.mjs` – zeichnet das Favicon aus der Blenden-Geometrie in `src/lib/blende.ts`.

### src/

- `main.tsx` – Einstieg im Browser: übernimmt das vorgerenderte HTML.
- `entry-server.tsx` – Einstieg für den Build: rendert eine Seite zu HTML.
- `App.tsx` – Liste aller Seiten und ihrer Adressen.
- `Layout.tsx` – Rahmen jeder Seite: Ladeanimation, Kopfzeile, Menü, Footer, Cursor, weiches Scrollen.
- `seo.ts` – Titel, Beschreibung, Vorschaubild und strukturierte Daten jeder Seite.
- `styles/index.css` – das Designsystem: Farben, Schriften, Grössen, Bausteine wie `.display` oder `.knopf`.

**src/data/** – alle Inhalte

- `projekte.json` – die Projekte mit Texten, Datum, Ort und Bildern samt Alt-Texten. Die Reihenfolge hier ist die Reihenfolge auf der Website. Felder unter `todo` sind offene Fragen und werden nirgends angezeigt.
- `seiten.json` – Name, Kontaktdaten, Formspree-Adresse, Titel und Beschreibungen der Seiten, Lieblingsbilder der Startseite, Porträt und die Weiterleitungen der alten Adressen.
- `bilder.json` – Grösse, Breiten, Grundfarbe und Aufnahmedaten jedes Bildes. Wird von `npm run bilder` geschrieben, nicht von Hand ändern.
- `index.ts` – verbindet die drei Dateien und liefert fertige Objekte für die Komponenten.

**src/components/** – gemeinsame Bausteine

- `Bild.tsx` – ein Foto mit AVIF/WebP in mehreren Breiten, Lazy Loading und Grundfarbe; dazu die Zeile mit den Aufnahmedaten.
- `bewegt.tsx` – Bewegungs-Bausteine: Text-Reveal, magnetische Knöpfe, Laufschrift, Bildmaske, Parallax.
- `Uebergang.tsx` – Seitenübergang mit hellblauem Vorhang; `TLink` für alle internen Links.
- `Teile.tsx` – Navigation, nummerierter Abschnittskopf.
- `Kopfzeile.tsx` – Logo, Ort und Zeit, Menü-Knopf; dazu der Scroll-Fortschritt.
- `Menue.tsx` – Vollbild-Menü mit Bildvorschau.
- `Fusszeile.tsx` – Footer mit Anfrage, Links und grossem Schriftzug.
- `Lader.tsx` – Ladeanimation bei jedem Aufruf. Sie wartet, bis Schriften, Bilder und auf der Startseite die 3D-Blende geladen sind (mindestens 1,2 s, höchstens 10 s).
- `Blende.tsx` – Kamerablende als SVG (Ladeanimation, 404, Ersatz für das 3D-Objekt).
- `Cursor.tsx` – eigener Mauszeiger mit Beschriftung (`data-cursor="Ansehen"`).
- `Sicher.tsx` – Fehlergrenze: fällt ein Teil aus, bleibt der Rest der Seite stehen.

**src/lib/**

- `bewegung.ts` – GSAP, ScrollTrigger, SplitText, weiches Scrollen (Lenis) und kleine Hilfen wie `wenigerBewegung()`.
- `blende.ts` – Geometrie der Blendenlamellen, für SVG und 3D.
- `vorladen.ts` – worauf die Ladeanimation wartet, das Nachladen der übrigen Bilder im Hintergrund und das Warten des Vorhangs beim Seitenwechsel.

**src/seiten/** – eine Datei pro Seite

- `Start.tsx`, `Projekte.tsx`, `Projekt.tsx`, `Bilder.tsx`, `UeberMich.tsx`, `Kontakt.tsx`, `Impressum.tsx`, `Datenschutz.tsx`, `Danke.tsx` und `NichtGefunden.tsx` (404, auch für unbekannte Projekte).

**Weitere Ordner**

- `start/` – Teile der Startseite: Hero mit Blende (ein Klick auf die Blende löst aus: abblenden, Blitz, wieder öffnen), Laufschrift-Band, Profil, Projektstrecke, Lieblingsbilder, Ablauf.
- `three/` – die 3D-Blende im Hero (three.js). Wird erst bei Bedarf nachgeladen; ohne WebGL oder mit "weniger Bewegung" bleibt die SVG-Blende.
- `projekte/` – Lightbox und Rechenhilfen für Projektseiten und "Alle Bilder".
- `inhalt/` – Teile für Über mich, Kontakt und die Rechtstexte: grosser Seitentitel, Anfrageformular, Häufige Fragen, Gerüst für Impressum und Datenschutz.

## Neues Projekt hinzufügen

1. Ordner anlegen: `originale/<ordner>/`, zum Beispiel `originale/sommerfest-kreuzlingen/`. Nur Kleinbuchstaben, Ziffern und Bindestriche.
2. Die Originale (JPG, PNG oder TIFF) direkt aus der Kamera oder dem Export in diesen Ordner legen. Die Dateinamen dürfen gross geschrieben sein (`EW-01234.jpg`), auf der Website heissen sie dann `ew-01234`.
3. In `src/data/projekte.json` einen neuen Eintrag in die Liste `projekte` einfügen, an der Stelle, an der das Projekt erscheinen soll. Am einfachsten einen bestehenden Eintrag kopieren und anpassen:
   - `slug`: Teil der Adresse, z. B. `sommerfest-kreuzlingen` → `/projekte/sommerfest-kreuzlingen/`
   - `titel`, `jahr`, `datum`, `ort` (darf leer bleiben), `kategorie`
   - `kurztext` (ein Satz), `beschreibung` (für Google, etwa 140 bis 160 Zeichen), `story` (Absätze)
   - `titelbild` mit `bild` und `alt`, `vorschaubild`
   - `bilder`: pro Bild `bild` (Schlüssel `ordner/dateiname` in Kleinbuchstaben ohne Endung, z. B. `sommerfest-kreuzlingen/ew-01234`) und `alt`
4. Alt-Texte beschreiben, was auf dem Bild zu sehen ist, in einem kurzen Satz. Sie sind für Menschen, die das Bild nicht sehen können, und für Suchmaschinen.
5. `npm run bilder` ausführen.
6. Mit `npm run dev` anschauen, dann mit `npm run build` prüfen, ob alles durchläuft.
7. Änderungen committen und pushen (ohne `originale/`). Die Website wird automatisch veröffentlicht.

Die Projektseite, der Eintrag in der Sitemap, die Nummerierung und die Links "Nächstes / Vorheriges Projekt" entstehen von selbst.

## Neues Bild hinzufügen

1. Das Original in den passenden Ordner unter `originale/<ordner>/` legen.
2. In `src/data/projekte.json` beim Projekt unter `bilder` einen Eintrag ergänzen: `{ "bild": "<ordner>/<dateiname>", "alt": "Was auf dem Bild zu sehen ist." }`. Die Reihenfolge in der Liste ist die Reihenfolge in der Galerie.
3. `npm run bilder` ausführen.
4. `npm run build` ausführen, dann committen und pushen.

Soll das Bild auf der Startseite bei den Lieblingsbildern erscheinen, den Schlüssel zusätzlich in `src/data/seiten.json` unter `startseite.lieblingsbilder` eintragen. Die Reihenfolge dort ist die Reihenfolge auf der Seite. Je zwei Bilder stehen nebeneinander, ein einzelnes am Schluss in der Mitte. Hoch- und Querformate gehen beide, jedes Bild wird ganz gezeigt. Das letzte Lieblingsbild ist im Menü auch das Vorschaubild für «Start».

## Texte und Kontaktdaten ändern

- Projekttexte: `src/data/projekte.json`
- Name, E-Mail, Instagram, Formspree-Adresse, Seitentitel und Beschreibungen: `src/data/seiten.json`
- WhatsApp erscheint auf der Kontaktseite und in der Datenschutzerklärung nur, wenn in `seiten.json` bei `whatsapp` eine Nummer oder ein Link eingetragen ist.
- Texte von Über mich, Kontakt, Impressum und Datenschutz stehen direkt in den Dateien unter `src/seiten/` und `src/inhalt/`. Die häufigen Fragen stehen in `src/data/fragen.ts`, von dort kommen sie auf die Kontaktseite, in die Daten für Suchmaschinen und in die `llms.txt`.

## Designsystem

Alles Gestalterische ist in `src/styles/index.css` an einer Stelle festgelegt.

- **Farben:** Schwarz `#0a0a0a` als Grundfläche, Stahl `#151a20` als zweite dunkle Fläche, Eisblau `#89cff0` als Akzent oder ganze Fläche, Hellblau `#b5e3ff` für Hover, Off-White `#f4f5f7` für Text. Grau `#8c98a5` nur für Nebentext auf dunklem Grund, Dunkelgrau `#4f5964` für Nebentext auf Eisblau. Weisser Text auf Eisblau ist zu schwach und wird nicht verwendet. Keine Farbverläufe.
- **Schriften:** Archivo (variable Schrift mit Breitenachse) für alles, schmal und schwer für Titel; IBM Plex Mono für kleine technische Beschriftungen. Beide werden von der eigenen Domain geladen.
- **Formen:** gerade Kanten, keine Rundungen, keine weichen Schatten, kein Glas-Effekt. Knöpfe haben eine harte, versetzte Schattenkante.
- **Bausteine (CSS-Klassen):** `.display` (riesige Titel), `.display-breit`, `.umriss` / `.umriss-eis` (nur Kontur), `.label` (Mono-Beschriftung), `.fliesstext`, `.rand` (Seitenrand), `.raster-linien` (sichtbares 12er-Raster), `.knopf`, `.auf-hell` (für Inhalte auf eisblauer Fläche), `.schnitt-oben` / `.schnitt-unten` (schräge Kanten).
- **Bewegung:** GSAP mit zwei eigenen Kurven (`schnitt` für Masken, `raus` für Einblendungen). Wer im Betriebssystem "weniger Bewegung" eingestellt hat, sieht alles sofort und ohne Animation.

## Veröffentlichen

Die Website wird mit GitHub Actions gebaut und veröffentlicht (`.github/workflows/deploy.yml`). Das passiert bei jedem Push auf `main`. Unter "Actions" lässt sich der Ablauf auch von Hand starten ("Run workflow").

Einmalig einstellen: in GitHub unter **Settings → Pages → Build and deployment → Source** die Option **GitHub Actions** wählen. Die eigene Domain bleibt dort unter "Custom domain" eingetragen; die Datei `public/CNAME` ist schon vorhanden.

Ob es geklappt hat, steht unter "Actions" (grüner Haken). Schlägt der Build fehl, zuerst lokal `npm run build` ausführen; die Fehlermeldung ist dort meist besser lesbar.

## Alte Adressen

Adressen der früheren Website, zum Beispiel `projekte-felix-jaehn.html` oder `galerie.html`, leiten automatisch auf die neuen Seiten weiter. Die Liste steht in `src/data/seiten.json` unter `weiterleitungen` (alte Adresse → neue Adresse). Beim Build entsteht für jede alte Adresse eine kleine HTML-Datei mit Weiterleitung. Wer noch einen alten Link findet, ergänzt ihn dort.

## Was nicht ins Repository kommt

- `originale/` – die Originalbilder in voller Grösse. Sie bleiben lokal und sind in `.gitignore` eingetragen, darum unbedingt separat sichern. In `public/fotos/` liegen nur die verkleinerten Web-Bilder ohne Metadaten.
- `node_modules/`, `dist/`, `dist-ssr/` – werden bei Bedarf neu erzeugt.
