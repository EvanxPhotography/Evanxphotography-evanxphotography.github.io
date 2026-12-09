/* Favicon erzeugen: eine kleine Blende, hellblau auf schwarz.
 *   node scripts/favicon.mjs   → public/favicon.svg, favicon-32.png, apple-touch-icon.png, favicon-192.png
 *   (192 px für Google: SVG nimmt Google im Suchergebnis nicht, empfohlen sind mehr als 48 px)
 * Muss nur neu laufen, wenn das Zeichen geändert werden soll. */

import fs from 'node:fs/promises';
import sharp from 'sharp';
import { blendenLamellen, alsPfad } from '../src/lib/blende.ts';

const lamellen = blendenLamellen({ lamellen: 6, offen: 0.42, radius: 40, drehung: 0.3 });
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-50 -50 100 100">
<rect x="-50" y="-50" width="100" height="100" fill="#0a0a0a"/>
<circle r="40" fill="#0a0a0a"/>
${lamellen.map((l) => `<path d="${alsPfad(l)}" fill="#89cff0" stroke="#0a0a0a" stroke-width="3.2" stroke-linejoin="round"/>`).join('\n')}
<circle r="41.5" fill="none" stroke="#f4f5f7" stroke-width="3"/>
</svg>
`;
await fs.writeFile('public/favicon.svg', svg);
await sharp(Buffer.from(svg)).resize(32, 32).png().toFile('public/favicon-32.png');
await sharp(Buffer.from(svg)).resize(180, 180).png().toFile('public/apple-touch-icon.png');
await sharp(Buffer.from(svg)).resize(192, 192).png().toFile('public/favicon-192.png');
console.log('Favicon geschrieben');

// favicon.ico für Browser, die ohne <link rel="icon"> danach fragen: ICO-Datei mit eingebettetem PNG
const png = await sharp(Buffer.from(svg)).resize(32, 32).png().toBuffer();
const kopf = Buffer.alloc(22);
kopf.writeUInt16LE(0, 0); kopf.writeUInt16LE(1, 2); kopf.writeUInt16LE(1, 4); // Typ Icon, 1 Bild
kopf.writeUInt8(32, 6); kopf.writeUInt8(32, 7); kopf.writeUInt8(0, 8); kopf.writeUInt8(0, 9);
kopf.writeUInt16LE(1, 10); kopf.writeUInt16LE(32, 12); kopf.writeUInt32LE(png.length, 14); kopf.writeUInt32LE(22, 18);
await fs.writeFile('public/favicon.ico', Buffer.concat([kopf, png]));
console.log('favicon.ico geschrieben');
