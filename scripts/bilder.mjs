/* Bilder für die Website vorbereiten.
 *
 *   npm run bilder          verarbeitet nur neue oder geänderte Originale
 *   npm run bilder -- --alle  verarbeitet alle neu
 *
 * Quelle:  originale/<ordner>/<DATEI>.jpg   (wird NICHT veröffentlicht, steht in .gitignore)
 * Ziel:    public/fotos/<ordner>/<datei>-<breite>.avif und .webp
 *          public/og/<ordner>-<datei>.jpg   (1200 × 630 für Vorschauen in Messengern und Social Media)
 *          src/data/bilder.json             (Grösse, Breiten, Grundfarbe und Belichtungsdaten pro Bild)
 *
 * Welche Bilder gebraucht werden, steht in src/data/projekte.json und src/data/seiten.json.
 * Ein Bild-Schlüssel ist "ordner/dateiname" in Kleinbuchstaben ohne Endung, z. B. "felix-jaehn/ew-01548".
 *
 * Alle Metadaten (auch GPS) werden entfernt, nur Urheber und Copyright werden neu geschrieben.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import exifReader from 'exif-reader';

const WURZEL = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const ORIGINALE = path.join(WURZEL, 'originale');
const ZIEL = path.join(WURZEL, 'public', 'fotos');
const OG_ZIEL = path.join(WURZEL, 'public', 'og');
const MANIFEST = path.join(WURZEL, 'src', 'data', 'bilder.json');

const BREITEN = [640, 1280, 1920];
const AVIF = { quality: 50, effort: 4 };
const WEBP = { quality: 76, effort: 5 };
const COPYRIGHT = { IFD0: { Copyright: '© Evan Winter, evanxphotography.com', Artist: 'Evan Winter' } };

const alle = process.argv.includes('--alle');

// ---------- Welche Bilder werden gebraucht? ----------

const projekte = JSON.parse(await fs.readFile(path.join(WURZEL, 'src/data/projekte.json'), 'utf8')).projekte;
const seiten = JSON.parse(await fs.readFile(path.join(WURZEL, 'src/data/seiten.json'), 'utf8'));

const schluessel = new Set();
const ogSchluessel = new Set();
for (const p of projekte) {
  schluessel.add(p.titelbild.bild);
  schluessel.add(p.vorschaubild);
  p.bilder.forEach((b) => schluessel.add(b.bild));
  ogSchluessel.add(p.titelbild.bild);
}
// alles aus seiten.json, das wie ein Bild-Schlüssel aussieht
JSON.stringify(seiten, (k, v) => {
  if (typeof v === 'string' && /^[a-z0-9-]+\/[a-z0-9-]+$/.test(v)) {
    schluessel.add(v);
    if (k === 'ogBild') ogSchluessel.add(v);
  }
  return v;
});

// ---------- Hilfsfunktionen ----------

async function originalFinden(key) {
  const [ordner, name] = key.split('/');
  const dateien = await fs.readdir(path.join(ORIGINALE, ordner)).catch(() => []);
  const treffer = dateien.find((d) => /\.(jpe?g|png|tiff?)$/i.test(d) && d.replace(/\.[^.]+$/, '').toLowerCase() === name);
  return treffer ? path.join(ORIGINALE, ordner, treffer) : null;
}

async function istAktuell(quelle, ziele) {
  if (alle) return false;
  try {
    const q = (await fs.stat(quelle)).mtimeMs;
    for (const z of ziele) if ((await fs.stat(z)).mtimeMs < q) return false;
    return true;
  } catch {
    return false;
  }
}

const hex = (n) => n.toString(16).padStart(2, '0');

// Belichtung lesbar machen: 1/250 s, f/2.8, ISO 3200, 85 mm, 23:38
function belichtung(exifPuffer) {
  if (!exifPuffer) return null;
  let e;
  try {
    e = exifReader(exifPuffer);
  } catch {
    return null;
  }
  const f = e.Photo || {};
  const t = f.ExposureTime;
  const zeit = f.DateTimeOriginal instanceof Date ? f.DateTimeOriginal : null;
  const daten = {
    blende: f.FNumber ? `f/${+f.FNumber.toFixed(1)}` : null,
    zeit: t ? (t >= 1 ? `${+t.toFixed(1)} s` : `1/${Math.round(1 / t)} s`) : null,
    iso: f.ISOSpeedRatings ? `ISO ${Array.isArray(f.ISOSpeedRatings) ? f.ISOSpeedRatings[0] : f.ISOSpeedRatings}` : null,
    brennweite: f.FocalLength ? `${Math.round(f.FocalLength)} mm` : null,
    // exif-reader liest die Aufnahmezeit als UTC ein, obwohl sie Ortszeit ist. Darum die UTC-Werte nehmen.
    uhrzeit: zeit ? `${String(zeit.getUTCHours()).padStart(2, '0')}:${String(zeit.getUTCMinutes()).padStart(2, '0')}` : null,
  };
  return Object.values(daten).some(Boolean) ? daten : null;
}

// ---------- Ein Bild verarbeiten ----------

async function verarbeiten(key, manifest) {
  const quelle = await originalFinden(key);
  if (!quelle) {
    console.warn(`  ! Original fehlt: ${key} (erwartet in originale/${key.split('/')[0]}/)`);
    return;
  }
  const [ordner, name] = key.split('/');
  const meta = await sharp(quelle).metadata();
  // Hochformat-Fotos aus der Kamera: Ausrichtung beachten
  const gedreht = (meta.orientation || 1) >= 5;
  const breite = gedreht ? meta.height : meta.width;
  const hoehe = gedreht ? meta.width : meta.height;

  const breiten = BREITEN.filter((b) => b < breite);
  if (breiten.length < BREITEN.length) breiten.push(Math.min(breite, BREITEN[BREITEN.length - 1]));

  await fs.mkdir(path.join(ZIEL, ordner), { recursive: true });
  const ziele = breiten.flatMap((b) => ['avif', 'webp'].map((f) => path.join(ZIEL, ordner, `${name}-${b}.${f}`)));

  if (!(await istAktuell(quelle, ziele))) {
    for (const b of breiten) {
      const basis = sharp(quelle).rotate().resize({ width: b, withoutEnlargement: true }).withExif(COPYRIGHT);
      await basis.clone().avif(AVIF).toFile(path.join(ZIEL, ordner, `${name}-${b}.avif`));
      await basis.clone().webp(WEBP).toFile(path.join(ZIEL, ordner, `${name}-${b}.webp`));
    }
    console.log(`  ✓ ${key} (${breiten.join(', ')})`);
  }

  const { dominant } = await sharp(quelle).rotate().resize(48).stats();
  manifest[key] = {
    breite,
    hoehe,
    breiten,
    farbe: `#${hex(dominant.r)}${hex(dominant.g)}${hex(dominant.b)}`,
    belichtung: belichtung(meta.exif),
  };

  if (ogSchluessel.has(key)) {
    await fs.mkdir(OG_ZIEL, { recursive: true });
    const og = path.join(OG_ZIEL, `${ordner}-${name}.jpg`);
    if (!(await istAktuell(quelle, [og]))) {
      await sharp(quelle).rotate().resize(1200, 630, { fit: 'cover', position: 'attention' })
        .withExif(COPYRIGHT).jpeg({ quality: 82, mozjpeg: true }).toFile(og);
    }
  }
}

// ---------- Los ----------

const liste = [...schluessel].sort();
console.log(`${liste.length} Bilder${alle ? ' (alle neu)' : ''} …`);
const manifest = {};
const PARALLEL = 4;
for (let i = 0; i < liste.length; i += PARALLEL) {
  await Promise.all(liste.slice(i, i + PARALLEL).map((k) => verarbeiten(k, manifest)));
}

// Sortiert schreiben, damit Änderungen gut lesbar sind
const sortiert = Object.fromEntries(Object.keys(manifest).sort().map((k) => [k, manifest[k]]));
await fs.writeFile(MANIFEST, JSON.stringify(sortiert, null, 1) + '\n');
console.log(`Fertig: ${Object.keys(sortiert).length} Bilder in src/data/bilder.json`);
