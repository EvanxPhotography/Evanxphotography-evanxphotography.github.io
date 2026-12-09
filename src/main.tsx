/* Einstieg im Browser. Die Seiten sind beim Build schon als HTML gerendert
 * (scripts/prerender.mjs); hier übernimmt React dieses HTML ("Hydrieren"). */

import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App from './App';
import './styles/index.css';

const basis = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';
const app = (
  <StrictMode>
    <BrowserRouter basename={basis}>
      <App />
    </BrowserRouter>
  </StrictMode>
);

const wurzel = document.getElementById('app')!;
// Im Entwicklungsmodus (npm run dev) gibt es kein vorgerendertes HTML
if (wurzel.firstElementChild) hydrateRoot(wurzel, app);
else createRoot(wurzel).render(app);
