/* 404 – Seite nicht gefunden.
 * Wird für unbekannte Adressen benutzt (Route "*", dist/404.html) und von der
 * Projektseite für unbekannte Projekte. Default-Export ohne Props.
 * Die Null in "404" ist eine Kamerablende, die sich schliesst: hier gibt es nichts zu sehen. */

import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import Blende, { type BlendeSteuerung } from '../components/Blende';
import { TLink } from '../components/Uebergang';
import { Magnetisch } from '../components/bewegt';
import { Kennung } from '../inhalt/Titel';
import { gsap, useGSAP, wenigerBewegung, wennGeladen, feinerZeiger } from '../lib/bewegung';
import '../inhalt/inhalt.css';

const ZU = 0.04;

export default function NichtGefunden() {
  const huelle = useRef<HTMLElement>(null);
  const blende = useRef<BlendeSteuerung>(null);
  const { pathname } = useLocation();
  // Pfad erst im Browser anzeigen: das vorgerenderte 404.html kennt die echte Adresse nicht
  const [pfad, setPfad] = useState('');
  useEffect(() => setPfad(pathname), [pathname]);

  // Blende schliesst sich nach dem Laden; mit der Maus darüber öffnet sie sich einen Spalt
  useGSAP(
    (_ctx, contextSafe) => {
      const b = blende.current;
      if (!b) return;
      if (wenigerBewegung()) {
        b.setzen(ZU, 0);
        return;
      }
      const stand = { offen: 0.85, drehung: -0.6 };
      const zeichnen = () => b.setzen(stand.offen, stand.drehung);
      zeichnen();
      const schliessen = contextSafe!(() => {
        gsap.to(stand, { offen: ZU, drehung: 0, duration: 1.6, ease: 'schnitt', delay: 0.35, onUpdate: zeichnen });
      });
      const aufheben = wennGeladen(schliessen);

      const ziel = huelle.current?.querySelector<HTMLElement>('[data-blende]');
      if (!ziel || !feinerZeiger()) return aufheben;
      const auf = contextSafe!(() => gsap.to(stand, { offen: 0.3, drehung: -0.25, duration: 0.6, ease: 'raus', overwrite: true, onUpdate: zeichnen }));
      const zu = contextSafe!(() => gsap.to(stand, { offen: ZU, drehung: 0, duration: 0.8, ease: 'schnitt', overwrite: true, onUpdate: zeichnen }));
      ziel.addEventListener('pointerenter', auf);
      ziel.addEventListener('pointerleave', zu);
      return () => {
        aufheben();
        ziel.removeEventListener('pointerenter', auf);
        ziel.removeEventListener('pointerleave', zu);
      };
    },
    { scope: huelle },
  );

  return (
    <section ref={huelle} className="relative overflow-hidden pt-32 pb-24 sm:pt-40 sm:pb-32">
      <div className="raster-linien absolute inset-0" aria-hidden="true" />
      <div className="rand relative">
        <Kennung nummer="404" titel="Nicht gefunden">
          {pfad && (
            <>
              {/* lange Adressen werden mit … gekürzt, damit die Zeile einzeilig bleibt */}
              <span className="flex max-w-[46vw] items-baseline justify-end gap-2 sm:max-w-[60vw]">
                Pfad <span className="min-w-0 truncate text-weiss">{pfad}</span>
              </span>
            </>
          )}
        </Kennung>

        <div className="mt-10 grid grid-cols-12 gap-x-4 sm:mt-14 xl:items-end">
          {/* "404" als Grafik: zwei Umriss-Vieren, dazwischen die Blende */}
          <div
            className="display col-span-12 flex items-center text-[clamp(9.5rem,52vw,36rem)] leading-[0.8] text-weiss select-none xl:col-span-8 xl:text-[36vw] 2xl:text-[clamp(20rem,33vw,40rem)]"
            aria-hidden="true"
          >
            <span className="umriss">4</span>
            <span data-blende="" className="mx-[0.03em] block h-[0.74em] w-[0.74em] shrink-0 -translate-y-[0.02em]">
              <Blende ref={blende} offen={ZU} lamellen={7} className="h-full w-full" />
            </span>
            <span className="umriss">4</span>
          </div>

          <div className="col-span-12 mt-12 border-t-2 border-weiss pt-10 sm:mt-16 xl:col-span-4 xl:mt-0 xl:mb-[0.4rem]">
            <h1 className="display text-[clamp(2.6rem,7vw,7rem)] xl:text-[clamp(3rem,4.4vw,5.5rem)]">Diese Seite gibt es nicht</h1>
            <p className="fliesstext mt-6 text-[length:var(--text-lead)] leading-snug xl:text-[clamp(1.125rem,1.5vw,1.5rem)]">
              Vielleicht hat sich die Adresse geändert. Hier findest du <TLink to="/projekte/">alle Projekte</TLink> oder kommst zurück zur{' '}
              <TLink to="/">Startseite</TLink>.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5">
              <Magnetisch>
                <TLink to="/projekte/" className="knopf" data-cursor="Ansehen">
                  Zu den Projekten <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </TLink>
              </Magnetisch>
              <TLink to="/" className="label group inline-flex items-center gap-2 py-3 text-weiss hover:text-eis">
                <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" aria-hidden="true" />
                <span className="unterstrichen">Zur Startseite</span>
              </TLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
