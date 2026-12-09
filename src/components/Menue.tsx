/* Vollbild-Menü
 * - Fällt von oben herein, die Einträge fahren nacheinander aus einer Maske
 * - Beim Darüberfahren erscheint rechts ein Bild zur Seite (nur Desktop)
 * - Dialog mit Fokusfalle: Tab bleibt im Menü (inkl. Schliessen-Knopf), Esc schliesst
 * - Hintergrund (Inhalt, Footer) ist solange "inert" */

import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { ArrowUpRight } from 'lucide-react';
import { NAVIGATION } from './Teile';
import Bild from './Bild';
import { useUebergang } from './Uebergang';
import { gsap, useGSAP, wenigerBewegung, scrollSperren } from '../lib/bewegung';
import { site, projekte, anzahlBilder, url } from '../data';

type Props = { offen: boolean; onSchliessen: () => void; knopfRef: React.RefObject<HTMLButtonElement | null> };

export default function Menue({ offen, onSchliessen, knopfRef }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const [aktiv, setAktiv] = useState(0);
  const [sichtbar, setSichtbar] = useState(false);
  const gehe = useUebergang();
  const { pathname } = useLocation();

  // Animation einmal aufbauen, dann nur vor- und zurückspielen
  useGSAP(
    () => {
      const el = panel.current;
      if (!el) return;
      tl.current = gsap
        .timeline({ paused: true, onReverseComplete: () => setSichtbar(false) })
        .fromTo(el, { clipPath: 'polygon(0 0, 100% 0, 100% 0%, 0 0%)' }, { clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)', duration: 0.75, ease: 'schnitt' })
        .from('[data-menue-zeile]', { yPercent: 110, duration: 0.8, ease: 'raus', stagger: 0.055 }, 0.3)
        .from('[data-menue-fuss]', { autoAlpha: 0, y: 12, duration: 0.5, stagger: 0.04 }, 0.5)
        .from('[data-menue-bild]', { clipPath: 'inset(0 0 100% 0)', duration: 0.9, ease: 'schnitt' }, 0.35);
    },
    { scope: panel },
  );

  useEffect(() => {
    const inhalt = [document.getElementById('inhalt'), document.querySelector('footer')];
    if (offen) {
      setSichtbar(true);
      scrollSperren(true);
      inhalt.forEach((el) => el?.setAttribute('inert', ''));
      // aktuelle Seite vorauswählen
      const i = NAVIGATION.findIndex((n) => n.pfad === pathname);
      setAktiv(i >= 0 ? i : 0);
      requestAnimationFrame(() => {
        if (wenigerBewegung()) tl.current?.progress(1);
        else tl.current?.timeScale(1).play();
        panel.current?.querySelector<HTMLElement>('a')?.focus();
      });
    } else {
      scrollSperren(false);
      inhalt.forEach((el) => el?.removeAttribute('inert'));
      if (tl.current && tl.current.progress() > 0) {
        if (wenigerBewegung()) {
          tl.current.progress(0);
          setSichtbar(false);
        } else tl.current.timeScale(1.6).reverse();
      }
    }
    // pathname absichtlich nicht als Abhängigkeit: nur beim Öffnen/Schliessen
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offen]);

  // Esc schliesst, Tab bleibt im Menü und im Menü-Knopf
  useEffect(() => {
    if (!offen) return;
    const taste = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onSchliessen();
        knopfRef.current?.focus();
      } else if (e.key === 'Tab' && panel.current) {
        const ziele = [knopfRef.current, ...panel.current.querySelectorAll<HTMLElement>('a, button')].filter(Boolean) as HTMLElement[];
        const pos = ziele.indexOf(document.activeElement as HTMLElement);
        const naechstes = e.shiftKey ? (pos <= 0 ? ziele.length - 1 : pos - 1) : pos === ziele.length - 1 ? 0 : pos + 1;
        e.preventDefault();
        ziele[naechstes].focus();
      }
    };
    document.addEventListener('keydown', taste);
    return () => document.removeEventListener('keydown', taste);
  }, [offen, onSchliessen, knopfRef]);

  const oeffnen = (pfad: string) => (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    gehe(pfad);
    // Menü schliesst sich hinter dem Vorhang
    window.setTimeout(onSchliessen, wenigerBewegung() ? 0 : 600);
  };

  return (
    <div
      id="menue"
      ref={panel}
      role="dialog"
      aria-modal="true"
      aria-label="Menü"
      hidden={!sichtbar}
      className="raster-linien fixed inset-0 z-[55] flex flex-col bg-stahl"
      style={{ clipPath: 'polygon(0 0, 100% 0, 100% 0%, 0 0%)' }}
    >
      <div className="rand grid flex-1 grid-cols-12 gap-x-4 pt-24 pb-6 sm:pt-28">
        <nav aria-label="Hauptnavigation" className="col-span-12 flex flex-col justify-center lg:col-span-7">
          <ul>
            {NAVIGATION.map((n, i) => (
              <li key={n.pfad} className="overflow-hidden border-b border-linie first:border-t">
                <a
                  href={url(n.pfad)}
                  onClick={oeffnen(n.pfad)}
                  onPointerEnter={() => setAktiv(i)}
                  onFocus={() => setAktiv(i)}
                  aria-current={pathname === n.pfad ? 'page' : undefined}
                  data-menue-zeile=""
                  className="group flex items-baseline gap-4 pb-1 sm:gap-6"
                >
                  <span className="label w-6 text-eis">{n.nr}</span>
                  <span
                    className={`display pt-[0.14em] text-[clamp(3rem,10.5vw,8.5rem)] transition-[transform,color] duration-500 ease-[var(--ease-raus)] group-hover:translate-x-4 group-focus-visible:translate-x-4 ${
                      aktiv === i ? 'text-eis' : 'umriss text-weiss'
                    }`}
                  >
                    {n.name}
                  </span>
                  <ArrowUpRight className="ml-auto h-8 w-8 shrink-0 self-center text-eis opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Bild zur gewählten Seite */}
        <div className="relative col-span-5 hidden flex-col justify-center pl-10 lg:flex" aria-hidden="true">
          <div data-menue-bild="" className="relative aspect-[4/5] w-full overflow-hidden border border-linie">
            {NAVIGATION.map((n, i) => (
              <div key={n.pfad} className="absolute inset-0 transition-[clip-path] duration-700 ease-[var(--ease-schnitt)]" style={{ clipPath: aktiv === i ? 'inset(0 0 0 0)' : 'inset(0 0 100% 0)' }}>
                <Bild bild={n.bild} sizes="36vw" className="h-full" verhaeltnis="auto" dekorativ />
              </div>
            ))}
            <span className="label absolute bottom-0 left-0 bg-schwarz px-2 py-1 text-eis">
              {NAVIGATION[aktiv].nr} / {NAVIGATION[aktiv].name}
            </span>
          </div>
          <p className="label mt-4 flex justify-between text-grau">
            <span>{projekte.length} Projekte</span>
            <span>{anzahlBilder} Bilder</span>
            <span>{site.jahr}</span>
          </p>
        </div>
      </div>

      <div className="rand label flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-linie py-5 text-grau">
        <a data-menue-fuss="" href={site.instagram} target="_blank" rel="noopener" className="text-weiss hover:text-eis">
          Instagram {site.instagramName} ↗
        </a>
        <a data-menue-fuss="" href={`mailto:${site.email}`} className="text-weiss hover:text-eis">
          {site.email}
        </a>
        <span className="ml-auto flex gap-6">
          <a data-menue-fuss="" href={url('impressum/')} onClick={oeffnen('/impressum/')} className="hover:text-eis">
            Impressum
          </a>
          <a data-menue-fuss="" href={url('datenschutz/')} onClick={oeffnen('/datenschutz/')} className="hover:text-eis">
            Datenschutz
          </a>
        </span>
      </div>
    </div>
  );
}
