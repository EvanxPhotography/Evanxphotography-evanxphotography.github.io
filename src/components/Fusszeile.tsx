/* Footer
 * Hellblaue Fläche mit Anfrage, Navigation, Kontakt und Rechtlichem.
 * Unten der Name als riesiger Schriftzug, der sich beim Hineinscrollen von links füllt. */

import { useRef } from 'react';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { TLink } from './Uebergang';
import { Magnetisch } from './bewegt';
import { NAVIGATION } from './Teile';
import { projekte, site } from '../data';
import { gsap, useGSAP, wenigerBewegung, scrollenZu } from '../lib/bewegung';
import { statistikAktiv } from '../lib/statistik';
import { EinstellungenKnopf } from './StatistikHinweis';
// Version der Website: bei jedem Commit im letzten Teil um 1 erhöhen (npm version patch --no-git-tag-version)
import { version } from '../../package.json';

export default function Fusszeile() {
  const schriftzug = useRef<HTMLDivElement>(null);
  const fuellung = useRef<HTMLSpanElement>(null);

  // Schriftzug auf volle Breite einpassen und beim Scrollen füllen
  useGSAP(
    () => {
      const huelle = schriftzug.current;
      if (!huelle) return;
      const texte = huelle.querySelectorAll<HTMLElement>('[data-schriftzug]');
      const einpassen = () => {
        const mess = texte[0];
        mess.style.fontSize = '100px';
        const breite = huelle.clientWidth - parseFloat(getComputedStyle(huelle).paddingLeft) * 2;
        const faktor = breite / mess.getBoundingClientRect().width;
        texte.forEach((t) => (t.style.fontSize = `${Math.floor(100 * faktor * 0.995)}px`));
      };
      document.fonts.ready.then(einpassen);
      const ro = new ResizeObserver(einpassen);
      ro.observe(huelle);

      if (!wenigerBewegung() && fuellung.current) {
        gsap.fromTo(
          fuellung.current,
          { clipPath: 'inset(0 100% 0 0)' },
          { clipPath: 'inset(0 0% 0 0)', ease: 'none', scrollTrigger: { trigger: huelle, start: 'top bottom', end: 'bottom bottom', scrub: 0.6 } },
        );
      }
      return () => ro.disconnect();
    },
    { scope: schriftzug },
  );

  return (
    <footer className="auf-hell relative overflow-hidden bg-eis text-schwarz">
      <div className="raster-linien auf-hell absolute inset-0" aria-hidden="true" />

      <div className="rand relative grid grid-cols-12 gap-x-4 gap-y-14 pt-20 pb-12 sm:pt-28">
        {/* Anfrage */}
        <div className="col-span-12 lg:col-span-7">
          <p className="label mb-6">Anfrage</p>
          <p className="display text-[length:var(--text-display)]">
            Fotos für
            <br />
            deinen Anlass?
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-6">
            <Magnetisch>
              <TLink to="/kontakt/#anfrage" className="knopf" data-cursor="Schreiben">
                Anfrage senden <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </TLink>
            </Magnetisch>
            <a href={`mailto:${site.email}`} className="unterstrichen text-lg font-medium [font-stretch:90%]">
              {site.email}
            </a>
          </div>
        </div>

        {/* Spalten */}
        <nav aria-label="Footer" className="col-span-12 grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-5">
          <div>
            <p className="label mb-4 text-grau-dunkel">Seiten</p>
            <ul className="space-y-1.5 text-lg [font-stretch:90%]">
              {NAVIGATION.map((n) => (
                <li key={n.pfad}>
                  <TLink to={n.pfad} className="hover:underline">
                    {n.name}
                  </TLink>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="label mb-4 text-grau-dunkel">Projekte</p>
            <ul className="space-y-1.5 text-lg [font-stretch:90%]">
              {projekte.map((p) => (
                <li key={p.slug}>
                  <TLink to={p.pfad} className="hover:underline">
                    {p.titel}
                  </TLink>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="label mb-4 text-grau-dunkel">Kontakt</p>
            <ul className="space-y-1.5 text-lg [font-stretch:90%]">
              <li>
                <a href={site.instagram} target="_blank" rel="noopener" className="hover:underline">
                  Instagram ↗
                </a>
              </li>
              <li>
                <a href={`mailto:${site.email}`} className="hover:underline">
                  E-Mail
                </a>
              </li>
              <li>
                <TLink to="/impressum/" className="hover:underline">
                  Impressum
                </TLink>
              </li>
              <li>
                <TLink to="/datenschutz/" className="hover:underline">
                  Datenschutz
                </TLink>
              </li>
              {statistikAktiv && (
                <li>
                  <EinstellungenKnopf className="text-left hover:underline">Statistik-Einstellungen</EinstellungenKnopf>
                </li>
              )}
            </ul>
          </div>
        </nav>
      </div>

      {/* Riesiger Schriftzug: Umriss, darüber die Füllung, die beim Scrollen von links kommt */}
      <div ref={schriftzug} className="rand relative" aria-hidden="true">
        <div className="relative leading-none">
          <span data-schriftzug="" className="display umriss block w-max whitespace-nowrap text-schwarz" style={{ fontSize: '19vw', lineHeight: 0.8 }}>
            Evan Winter
          </span>
          <span ref={fuellung} data-schriftzug="" className="display absolute top-0 left-0 block w-max whitespace-nowrap text-schwarz" style={{ fontSize: '19vw', lineHeight: 0.8 }}>
            Evan Winter
          </span>
        </div>
      </div>

      <div className="rand label relative flex flex-wrap items-center gap-x-8 gap-y-2 border-t border-schwarz/20 py-5">
        <span>© {site.jahr} Evan Winter · Alle Fotos urheberrechtlich geschützt</span>
        <button type="button" onClick={() => scrollenZu(0)} className="ml-auto flex items-center gap-2 hover:underline">
          Nach oben <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        {/* Versionsnummer, ganz klein in der Ecke */}
        <span className="absolute right-[var(--spacing-rand)] bottom-1 text-[0.625rem] leading-none text-grau-dunkel">{`V${version}`}</span>
      </div>
    </footer>
  );
}
