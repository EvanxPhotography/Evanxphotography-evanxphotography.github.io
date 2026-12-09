/* Seitenübergang: Beim Klick auf einen internen Link fährt ein hellblauer, schräger
 * Vorhang über den Bildschirm, der Name der Zielseite steigt aus einer Maske, und darunter
 * füllt sich eine Linie, während die Bilder im ersten Bildschirm der neuen Seite laden.
 * Dann steigt der Name hinaus, der Vorhang gleitet weg und die neue Seite hat ihren
 * Auftritt (wennGeladen in lib/bewegung.ts wartet darauf). Mit "weniger Bewegung" wird
 * direkt gewechselt.
 *
 * Für interne Links immer <TLink to="/projekte/"> statt <a> oder <Link> verwenden. */

import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode } from 'react';
import { Link, useLocation, useNavigate, type LinkProps } from 'react-router';
import { gsap, ScrollTrigger, wenigerBewegung, nachObenSpringen, scrollenZu } from '../lib/bewegung';
import { obereBilderBereit } from '../lib/vorladen';
import { NAVIGATION } from './Teile';
import { projekte } from '../data';

const Kontext = createContext<(ziel: string) => void>(() => {});
export const useUebergang = () => useContext(Kontext);

// Name der Zielseite auf dem Vorhang, so wie er im Menü bzw. auf der Seite steht
const WEITERE: Record<string, string> = { '/impressum/': 'Impressum', '/datenschutz/': 'Datenschutz', '/danke/': 'Danke' };
function zielName(pfad: string) {
  const p = pfad.endsWith('/') ? pfad : pfad + '/';
  const name = NAVIGATION.find((n) => n.pfad === p)?.name ?? projekte.find((x) => x.pfad === p)?.titel ?? WEITERE[p];
  if (name) return name;
  const teile = p.split('/').filter(Boolean);
  return teile.length ? teile[teile.length - 1].replace(/-/g, ' ') : 'Start';
}

export function UebergangProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const vorhang = useRef<HTMLDivElement>(null);
  const beschriftung = useRef<HTMLSpanElement>(null);
  const innen = useRef<HTMLDivElement>(null);
  const balken = useRef<HTMLSpanElement>(null);
  const laeuft = useRef(false);
  const warten = useRef<(() => void) | null>(null);

  // Sobald die neue Seite gerendert ist, geht es weiter
  useEffect(() => {
    if (warten.current) {
      const weiter = warten.current;
      warten.current = null;
      requestAnimationFrame(weiter);
    }
  }, [location.key]);

  const gehe = useCallback(
    (ziel: string) => {
      const [pfad, anker] = ziel.split('#');
      // Gleiche Seite: nur zum Anker oder nach oben scrollen
      if (!pfad || pfad === location.pathname) {
        const el = anker ? document.getElementById(anker) : null;
        if (el) scrollenZu(el, -80);
        else if (!anker) scrollenZu(0);
        return;
      }
      if (laeuft.current) return;
      if (wenigerBewegung() || !vorhang.current) {
        navigate(ziel);
        return;
      }
      laeuft.current = true;
      const v = vorhang.current;
      const html = document.documentElement;
      const start = performance.now();
      if (beschriftung.current) beschriftung.current.textContent = zielName(pfad);
      gsap
        .timeline()
        .set(v, { visibility: 'visible', y: 0, yPercent: 115, skewY: -7 })
        .set(innen.current, { yPercent: 110 })
        .set(balken.current, { scaleX: 0 })
        .to(v, { yPercent: 0, duration: 0.6, ease: 'schnitt' })
        .to(innen.current, { yPercent: 0, duration: 0.7, ease: 'raus' }, 0.3)
        .add(() => {
          // Die neue Seite wartet mit ihren Auftritten, bis der Vorhang geht
          html.classList.add('wechselt');
          warten.current = async () => {
            nachObenSpringen();
            ScrollTrigger.refresh();
            const el = anker ? document.getElementById(anker) : null;
            if (el) scrollenZu(el, -80);
            // Linie zeigt, wie viele Bilder im ersten Bildschirm schon da sind (höchstens 1,5 s warten);
            // der Name bleibt mindestens so lange stehen, dass man ihn lesen kann
            await Promise.all([
              obereBilderBereit(1500, (anteil) => {
                gsap.to(balken.current, { scaleX: anteil, duration: 0.35, ease: 'power2.out', overwrite: true });
              }),
              new Promise((r) => window.setTimeout(r, Math.max(0, 950 - (performance.now() - start)))),
            ]);
            gsap
              .timeline()
              .to(balken.current, { scaleX: 1, duration: 0.15, ease: 'power2.out', overwrite: true })
              .to(innen.current, { yPercent: -110, duration: 0.5, ease: 'schnitt' })
              .to(v, { yPercent: -115, duration: 0.85, ease: 'power3.inOut' }, '<0.1')
              .add(() => {
                html.classList.remove('wechselt');
                window.dispatchEvent(new Event('ew:geladen'));
              }, '<0.3')
              .set(v, { visibility: 'hidden' })
              .add(() => {
                laeuft.current = false;
              });
          };
          navigate(ziel);
        }, 0.6); // sobald der Vorhang alles bedeckt
    },
    [location.pathname, navigate],
  );

  return (
    <Kontext.Provider value={gehe}>
      {children}
      {/* Vorhang: grösser als der Bildschirm und schräg, damit die Kante schräg durchläuft */}
      <div
        ref={vorhang}
        aria-hidden="true"
        className="pointer-events-none fixed -inset-x-[10vw] -inset-y-[18vh] z-[80] flex items-center justify-center bg-eis text-schwarz"
        // nur versteckt; die Lage setzt GSAP (ein transform hier würde GSAP als zusätzliches y übernehmen)
        style={{ visibility: 'hidden' }}
      >
        <div style={{ transform: 'skewY(7deg)' }}>
          {/* Maske: Name und Ladelinie steigen gemeinsam herein und hinaus */}
          <div className="overflow-clip pt-[0.14em] pb-2">
            <div ref={innen}>
              <span className="display block text-[length:var(--text-display)]" ref={beschriftung} />
              <span ref={balken} className="mt-4 block h-1 w-full origin-left bg-schwarz" style={{ transform: 'scaleX(0)' }} />
            </div>
          </div>
        </div>
      </div>
    </Kontext.Provider>
  );
}

type TLinkProps = Omit<LinkProps, 'to'> & { to: string };

/** Interner Link mit Seitenübergang */
export function TLink({ to, onClick, target, ...rest }: TLinkProps) {
  const gehe = useUebergang();
  return (
    <Link
      to={to}
      target={target}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || target) return;
        e.preventDefault();
        gehe(to);
      }}
      {...rest}
    />
  );
}
