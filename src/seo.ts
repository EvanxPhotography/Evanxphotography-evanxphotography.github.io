/* SEO: Titel, Beschreibung, Vorschaubild und strukturierte Daten (JSON-LD) pro Seite.
 * Wird zweimal benutzt:
 *   - beim Build (scripts/prerender.mjs) für das <head> jeder HTML-Datei
 *   - im Browser (Layout) beim Wechsel zwischen Seiten */

import { projekte, projektVon, site, seitenTexte, ogBildUrl, url, bild, bildUrl, portrait, type Bild, type SeitenSchluessel } from './data';
import { FRAGEN } from './data/fragen';

export type Kopf = {
  titel: string;
  beschreibung: string;
  /** Pfad ohne Basis, z. B. /projekte/felix-jaehn/ */
  pfad: string;
  ogBild: string;
  ogBildAlt: string;
  noindex: boolean;
  typ: 'website' | 'article' | 'profile';
  jsonld: object[];
};

/** Alle Seiten, die beim Build als HTML-Datei erzeugt werden */
export const ROUTEN = [
  '/',
  '/projekte/',
  ...projekte.map((p) => p.pfad),
  '/bilder/',
  '/ueber-mich/',
  '/kontakt/',
  '/impressum/',
  '/datenschutz/',
  '/danke/',
  '/404',
];

const SEITEN: Record<string, SeitenSchluessel> = {
  '/': 'start',
  '/projekte/': 'projekte',
  '/bilder/': 'bilder',
  '/ueber-mich/': 'ueber-mich',
  '/kontakt/': 'kontakt',
  '/impressum/': 'impressum',
  '/datenschutz/': 'datenschutz',
  '/danke/': 'danke',
  '/404': '404',
};

const absolut = (pfad: string) => site.website + url(pfad);

const PERSON_ID = `${site.website}/#evan`;

/* Wer, was und wo: nur Angaben, die auch sichtbar auf der Website stehen.
 * Keine Wohnadresse, die steht nur im Impressum. */
const PERSON = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: site.name,
  url: site.website + '/',
  image: site.website + bildUrl(portrait, 1280),
  jobTitle: 'Fotograf',
  description: 'Fotograf am Bodensee und im Thurgau. Fotografiert Konzerte, Festivals und Gottesdienste, meistens in Kreuzlingen, Konstanz und Amriswil.',
  knowsAbout: ['Konzertfotografie', 'Eventfotografie', 'Festivals', 'Gottesdienste', 'Video', 'Livestream'],
  email: `mailto:${site.email}`,
  sameAs: [site.instagram],
};

/** Kurzer Verweis auf die Person, damit jede Seite für sich verständlich ist */
const PERSON_KURZ = { '@type': 'Person', '@id': PERSON_ID, name: site.name, url: site.website + '/' };

/** Das Angebot mit dem Gebiet, in dem Evan fotografiert (für Suchen wie "Fotograf Kreuzlingen") */
const ANGEBOT = {
  '@type': 'Service',
  '@id': `${site.website}/#angebot`,
  name: 'Fotos für Konzerte, Festivals, Events und Gottesdienste',
  serviceType: 'Event- und Konzertfotografie',
  description:
    'Fotos für Konzerte, Festivals, Events und Gottesdienste, auf Wunsch auch Video. Unverbindliches Angebot je nach Anlass und Aufwand, die fertigen Bilder kommen in der Regel 3 bis 7 Tage nach dem Anlass über einen Download-Link.',
  provider: { '@id': PERSON_ID },
  areaServed: [
    { '@type': 'City', name: 'Kreuzlingen' },
    { '@type': 'City', name: 'Konstanz' },
    { '@type': 'City', name: 'Amriswil' },
    { '@type': 'AdministrativeArea', name: 'Thurgau' },
    { '@type': 'Place', name: 'Bodensee' },
  ],
  url: absolut('/kontakt/'),
};

/** Häufige Fragen der Kontaktseite */
const FAQ = {
  '@type': 'FAQPage',
  mainEntity: FRAGEN.map((f) => ({ '@type': 'Question', name: f.frage, acceptedAnswer: { '@type': 'Answer', text: f.antwort } })),
};

/* Bildrechte für die Google-Bildersuche: Urheber, Copyright, Bedingungen (Impressum, Abschnitt
 * Urheberrecht) und wo man ein Bild anfragen kann */
const BILDRECHTE = {
  creator: PERSON_KURZ,
  creditText: site.name,
  copyrightNotice: `© ${site.name}`,
  license: absolut('/impressum/') + '#urheberrecht',
  acquireLicensePage: absolut('/kontakt/') + '#anfrage',
};

/* Bevorzugtes Bild einer Seite für Google, z. B. für das kleine Bild neben dem Suchergebnis.
 * Google rät zu einem grossen Foto ohne Schrift, das zur Seite passt (kein Logo).
 * Ob es erscheint, entscheidet Google selbst. */
function hauptbild(b: Bild) {
  if (!b.breiten.length) return undefined;
  const breite = b.breiten.find((x) => x >= 1920) ?? b.breiten[b.breiten.length - 1];
  const adresse = site.website + bildUrl(b, 1920);
  return {
    '@type': 'ImageObject',
    url: adresse,
    contentUrl: adresse,
    width: breite,
    height: Math.round((breite * b.hoehe) / b.breite),
    ...(b.alt ? { description: b.alt } : {}),
    ...BILDRECHTE,
  };
}

/** "Felix Jaehn in Konstanz 2026": Name, Ort (falls er nicht schon im Namen steht) und Jahr */
export const projektName = (p: { titel: string; ort: string; jahr: string }) =>
  `${p.titel}${p.ort && !p.titel.includes(p.ort) ? ` in ${p.ort}` : ''} ${p.jahr}`;

function brotkrumen(...teile: [string, string][]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [['Start', '/'] as [string, string], ...teile].map(([name, pfad], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: absolut(pfad),
    })),
  };
}

/** Pfad vereinheitlichen: Basis weg, immer mit / am Ende (ausser /404) */
export function pfadNormal(pfad: string) {
  let p = pfad.split(/[?#]/)[0];
  const basis = url('');
  if (basis !== '/' && p.startsWith(basis)) p = '/' + p.slice(basis.length);
  if (p === '/404' || p === '/404.html') return '/404';
  if (!p.endsWith('/')) p += '/';
  return p;
}

export function kopfFuer(roh: string): Kopf {
  const pfad = pfadNormal(roh);
  const projekt = projektVon(pfad.match(/^\/projekte\/([^/]+)\/$/)?.[1]);

  if (projekt) {
    return {
      titel: `${projektName(projekt)}: Fotos | ${site.name}`,
      beschreibung: projekt.beschreibung,
      pfad,
      ogBild: ogBildUrl(projekt.titelbild.key),
      ogBildAlt: projekt.titelbild.alt,
      noindex: false,
      typ: 'article',
      jsonld: [
        {
          '@type': 'ImageGallery',
          name: projekt.titel,
          description: projekt.beschreibung,
          url: absolut(pfad),
          primaryImageOfPage: hauptbild(projekt.titelbild),
          inLanguage: 'de-CH',
          creator: PERSON_KURZ,
          ...(projekt.ort ? { contentLocation: { '@type': 'Place', name: projekt.ort } } : {}),
          image: projekt.bilder.map((b) => ({
            '@type': 'ImageObject',
            contentUrl: site.website + bildUrl(b, 1920),
            description: b.alt,
            ...BILDRECHTE,
          })),
        },
        brotkrumen(['Projekte', '/projekte/'], [projekt.titel, pfad]),
      ],
    };
  }

  const schluessel = SEITEN[pfad] ?? '404';
  const s = seitenTexte[schluessel] as { titel: string; beschreibung: string; ogBild: string; noindex?: boolean };
  const jsonld: object[] = [];
  if (schluessel === 'start') {
    jsonld.push(
      {
        '@type': 'WebSite',
        '@id': `${site.website}/#website`,
        name: site.marke,
        alternateName: `${site.name} Fotografie`,
        url: site.website + '/',
        inLanguage: 'de-CH',
        publisher: { '@id': PERSON_ID },
      },
      {
        '@type': 'WebPage',
        '@id': `${site.website}/#startseite`,
        url: site.website + '/',
        name: s.titel,
        description: s.beschreibung,
        inLanguage: 'de-CH',
        isPartOf: { '@id': `${site.website}/#website` },
        about: { '@id': PERSON_ID },
        primaryImageOfPage: hauptbild(bild(s.ogBild)),
      },
      PERSON,
      ANGEBOT,
    );
  } else if (schluessel === 'kontakt') {
    jsonld.push(PERSON, ANGEBOT, FAQ, brotkrumen(['Kontakt', pfad]));
  } else if (schluessel === 'ueber-mich') {
    jsonld.push({ '@type': 'ProfilePage', mainEntity: PERSON, primaryImageOfPage: hauptbild(bild(s.ogBild)) }, brotkrumen(['Über mich', pfad]));
  } else if (schluessel === 'projekte') {
    jsonld.push(
      {
        '@type': 'CollectionPage',
        name: 'Projekte',
        url: absolut(pfad),
        primaryImageOfPage: hauptbild(bild(s.ogBild)),
        hasPart: projekte.map((p) => ({ '@type': 'ImageGallery', name: p.titel, url: absolut(p.pfad) })),
      },
      brotkrumen(['Projekte', pfad]),
    );
  } else if (!s.noindex) {
    jsonld.push(brotkrumen([s.titel.split(' | ')[0], pfad]));
  }

  return {
    titel: s.titel,
    beschreibung: s.beschreibung,
    pfad,
    ogBild: ogBildUrl(s.ogBild),
    ogBildAlt: 'Foto von Evan Winter',
    noindex: !!s.noindex,
    typ: schluessel === 'ueber-mich' ? 'profile' : 'website',
    jsonld,
  };
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Fertige <head>-Tags für den Build */
export function kopfHtml(k: Kopf) {
  const kanonisch = k.pfad === '/404' ? null : absolut(k.pfad);
  const og = site.website + k.ogBild;
  const zeilen = [
    `<title>${esc(k.titel)}</title>`,
    `<meta name="description" content="${esc(k.beschreibung)}">`,
    `<meta name="robots" content="${k.noindex ? 'noindex' : 'max-image-preview:large'}">`,
    kanonisch ? `<link rel="canonical" href="${kanonisch}">` : '',
    `<link rel="icon" href="${url('favicon.svg')}" type="image/svg+xml">`,
    `<link rel="icon" href="${url('favicon-32.png')}" sizes="32x32" type="image/png">`,
    // Für Google: SVG nimmt Google für das Zeichen im Suchergebnis nicht, und es empfiehlt mehr als 48 px
    `<link rel="icon" href="${url('favicon-192.png')}" sizes="192x192" type="image/png">`,
    `<link rel="apple-touch-icon" href="${url('apple-touch-icon.png')}">`,
    `<meta property="og:type" content="${k.typ}">`,
    `<meta property="og:site_name" content="${esc(site.marke)}">`,
    `<meta property="og:locale" content="de_CH">`,
    `<meta property="og:title" content="${esc(k.titel)}">`,
    `<meta property="og:description" content="${esc(k.beschreibung)}">`,
    kanonisch ? `<meta property="og:url" content="${kanonisch}">` : '',
    `<meta property="og:image" content="${og}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${esc(k.ogBildAlt)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    k.jsonld.length
      ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': k.jsonld }).replace(/</g, '\\u003c')}</script>`
      : '',
  ];
  return zeilen.filter(Boolean).join('\n    ');
}

/** Im Browser beim Seitenwechsel: Titel und wichtigste Meta-Tags anpassen */
export function kopfAnwenden(k: Kopf) {
  document.title = k.titel;
  const setzen = (sel: string, attr: string, wert: string) => document.head.querySelector(sel)?.setAttribute(attr, wert);
  setzen('meta[name="description"]', 'content', k.beschreibung);
  setzen('link[rel="canonical"]', 'href', absolut(k.pfad));
  setzen('meta[property="og:title"]', 'content', k.titel);
  setzen('meta[property="og:description"]', 'content', k.beschreibung);
  setzen('meta[property="og:url"]', 'content', absolut(k.pfad));
  setzen('meta[property="og:image"]', 'content', site.website + k.ogBild);
}
