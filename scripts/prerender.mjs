/* Letzter Build-Schritt: jede Seite als fertige HTML-Datei schreiben.
 *
 * Läuft automatisch in "npm run build" nach den beiden Vite-Builds:
 *   dist/            Browser-Version (JS, CSS, Bilder aus public/)
 *   dist-ssr/        Server-Version, mit der hier jede Seite zu HTML gerendert wird
 *
 * Ergebnis in dist/:
 *   index.html, projekte/index.html, projekte/<slug>/index.html, … , 404.html
 *   sitemap.xml, robots.txt
 *   llms.txt (Kurzfassung der Website als Text für KI-Suchen, aus denselben Daten wie die Seiten)
 *   Weiterleitungen von den alten Adressen (z. B. projekte-felix-jaehn.html → /projekte/felix-jaehn/)
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const WURZEL = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const DIST = path.join(WURZEL, 'dist');
const SSR = path.join(WURZEL, 'dist-ssr');
const BASIS = (process.env.BASE_PATH || '/').replace(/\/?$/, '/');

const vorlage = await fs.readFile(path.join(DIST, 'index.html'), 'utf8');
const { render, ROUTEN, kopfFuer, kopfHtml, weiterleitungen, website, site, FRAGEN } = await import(pathToFileURL(path.join(SSR, 'entry-server.js')).href);

// Headline-Schrift vorladen (nur die lateinische Variante, die fast jede Seite braucht)
const assets = await fs.readdir(path.join(DIST, 'assets'));
const schrift = assets.find((d) => /^archivo-latin-wdth-normal.*\.woff2$/.test(d));
const vorladen = schrift ? `<link rel="preload" href="${BASIS}assets/${schrift}" as="font" type="font/woff2" crossorigin>` : '';
if (!schrift) console.warn('! Schriftdatei zum Vorladen nicht gefunden');

// Besucherstatistik (GoatCounter, ohne Cookies). public/goatcounter.js ist eine unveränderte Kopie
// von https://gc.zgo.at/count.js; die Adresse /count bleibt laut GoatCounter dauerhaft kompatibel.
// Der Zähler zählt den ersten Aufruf selbst, Seitenwechsel danach zählt src/lib/statistik.ts.
// Auf localhost zählt er nicht. Nur im Build, nicht in "npm run dev".
const zaehler = site.goatcounter ? `<script data-goatcounter="${site.goatcounter}" async src="${BASIS}goatcounter.js"></script>\n  ` : '';

const datei = (route) => (route === '/' ? 'index.html' : route === '/404' ? '404.html' : path.join(route, 'index.html'));

let anzahl = 0;
for (const route of ROUTEN) {
  const html = render(route);
  const kopf = kopfHtml(kopfFuer(route));
  const seite = vorlage.replace('<!--kopf-->', `${kopf}\n    ${vorladen}`).replace('<!--app-->', html).replace('</body>', `${zaehler}</body>`);
  const ziel = path.join(DIST, datei(route));
  await fs.mkdir(path.dirname(ziel), { recursive: true });
  await fs.writeFile(ziel, seite);
  anzahl++;
}
console.log(`✓ ${anzahl} Seiten vorgerendert`);

// ---------------------------------------------------------------- Sitemap und robots.txt

const heute = new Date().toISOString().slice(0, 10);
const indexierbar = ROUTEN.filter((r) => r !== '/404' && !kopfFuer(r).noindex);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexierbar.map((r) => `  <url><loc>${website}${BASIS}${r.replace(/^\//, '')}</loc><lastmod>${heute}</lastmod></url>`).join('\n')}
</urlset>
`;
await fs.writeFile(path.join(DIST, 'sitemap.xml'), sitemap);
await fs.writeFile(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${website}${BASIS}sitemap.xml\n`);
console.log(`✓ sitemap.xml (${indexierbar.length} Seiten), robots.txt`);

// ---------------------------------------------------------------- llms.txt
// Aufbau nach llmstxt.org: Name, Zusammenfassung, Details, dann Listen mit Links.

const adresse = (r) => `${website}${BASIS}${r.replace(/^\//, '')}`;
const linkZeile = (r) => {
  const k = kopfFuer(r);
  const name = r === '/' ? 'Start' : k.titel.split(' | ')[0].replace(/: Fotos$/, '');
  return `- [${name}](${adresse(r)}): ${k.beschreibung}`;
};
const istProjekt = (r) => /^\/projekte\/[^/]+\/$/.test(r);
const llms = `# ${site.name}

> ${kopfFuer('/').beschreibung}

Website von ${site.name} (${site.marke}). Anfragen über das Formular auf ${adresse('/kontakt/')}, per E-Mail an ${site.email} oder auf Instagram: ${site.instagram}

Häufige Fragen:

${FRAGEN.map((f) => `- ${f.frage} ${f.antwort}`).join('\n')}

## Seiten

${indexierbar.filter((r) => !istProjekt(r)).map(linkZeile).join('\n')}

## Projekte

${indexierbar.filter(istProjekt).map(linkZeile).join('\n')}
`;
await fs.writeFile(path.join(DIST, 'llms.txt'), llms);
console.log('✓ llms.txt');

// ---------------------------------------------------------------- Weiterleitungen alter Adressen

let umgeleitet = 0;
for (const [alt, neu] of Object.entries(weiterleitungen)) {
  if (alt === 'index.html') continue; // das ist die neue Startseite selbst
  const ziel = `${BASIS}${neu.replace(/^\//, '')}`;
  const html = `<!doctype html>
<html lang="de-CH">
<head>
<meta charset="utf-8">
<title>Weiterleitung | evanxphotography</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${website}${ziel}">
<meta http-equiv="refresh" content="0; url=${ziel}">
</head>
<body style="background:#0a0a0a;color:#f4f5f7;font-family:system-ui,sans-serif;padding:2rem">
<p>Diese Seite ist umgezogen: <a style="color:#89cff0" href="${ziel}">${website}${ziel}</a></p>
</body>
</html>
`;
  const pfad = path.join(DIST, alt);
  await fs.mkdir(path.dirname(pfad), { recursive: true });
  await fs.writeFile(pfad, html);
  umgeleitet++;
}
console.log(`✓ ${umgeleitet} Weiterleitungen von alten Adressen`);

// Server-Build wird nicht veröffentlicht
await fs.rm(SSR, { recursive: true, force: true });
