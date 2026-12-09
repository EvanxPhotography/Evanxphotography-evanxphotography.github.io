/* Einstieg für den Build: rendert eine Seite zu HTML (wird von scripts/prerender.mjs benutzt). */

import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import App from './App';

export { ROUTEN, kopfFuer, kopfHtml } from './seo';
export { site } from './data';
export { FRAGEN } from './data/fragen';
import seiten from './data/seiten.json';
export const weiterleitungen = seiten.weiterleitungen as Record<string, string>;
export const website = seiten.website;

export function render(pfad: string) {
  const basis = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';
  return renderToString(
    <StrictMode>
      <StaticRouter location={pfad === '/' ? basis : basis.replace(/\/$/, '') + pfad} basename={basis}>
        <App />
      </StaticRouter>
    </StrictMode>,
  );
}
