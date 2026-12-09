/* 04 / Ablauf: drei Schritte auf weisser Fläche mit schrägen Kanten.
 * Beim Scrollen läuft ein schwarzer Balken über die Schritte und füllt die grossen
 * Ziffern nacheinander (Umriss → voll). Ohne JavaScript sind sie einfach voll. */

import { useRef, type ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Magnetisch } from '../components/bewegt';
import { Abschnittskopf } from '../components/Teile';
import { TLink } from '../components/Uebergang';
import { site } from '../data';
import { gsap, useGSAP } from '../lib/bewegung';

type Schritt = { titel: string; text: ReactNode };

const SCHRITTE: Schritt[] = [
  {
    titel: 'Anfrage',
    text: (
      <>
        Schreib mir über das{' '}
        <TLink to="/kontakt/#anfrage" className="unterstrichen">
          Formular
        </TLink>
        , per{' '}
        <a href={`mailto:${site.email}`} className="unterstrichen">
          E-Mail
        </a>{' '}
        oder auf{' '}
        <a href={site.instagram} target="_blank" rel="noopener noreferrer" className="unterstrichen">
          Instagram
        </a>
        .
      </>
    ),
  },
  {
    titel: 'Angebot',
    text: 'Du bekommst ein unverbindliches Angebot, je nach Anlass und Aufwand.',
  },
  {
    titel: 'Bilder',
    text: 'Die fertigen Bilder bekommst du in der Regel 3 bis 7 Tage nach dem Anlass über einen Download-Link.',
  },
];

export default function Ablauf() {
  const huelle = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = huelle.current;
      const schritte = el?.querySelector('[data-schritte]');
      const balken = el?.querySelector('[data-balken]');
      if (!el || !schritte || !balken) return;
      const mm = gsap.matchMedia();
      const ziffern = gsap.utils.toArray<HTMLElement>('[data-fuellung]', el);

      // Breit: ein Balken über alle drei Spalten, Ziffern füllen sich der Reihe nach
      mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: schritte, start: 'top 78%', end: 'bottom 55%', scrub: 0.5 },
        });
        tl.fromTo(balken, { scaleX: 0 }, { scaleX: 1, ease: 'none', duration: 3 }, 0);
        ziffern.forEach((z, i) => {
          tl.fromTo(z, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', duration: 0.8 }, i + 0.1);
        });
      });

      // Schmal: jede Ziffer füllt sich beim Hineinscrollen
      mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', () => {
        ziffern.forEach((z) => {
          gsap.fromTo(
            z,
            { clipPath: 'inset(100% 0% 0% 0%)' },
            { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: z, start: 'top 85%', end: 'top 50%', scrub: 0.5 } },
          );
        });
      });
    },
    { scope: huelle },
  );

  return (
    <section
      ref={huelle}
      aria-labelledby="ablauf-titel"
      className="auf-hell relative bg-weiss pt-[calc(4vw+clamp(4rem,8vw,8rem))] pb-[calc(4vw+clamp(4.5rem,9vw,9rem))] text-schwarz [clip-path:polygon(0_4vw,100%_0,100%_calc(100%-4vw),0_100%)]"
    >
      <div className="raster-linien auf-hell pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="rand relative">
        <div aria-hidden="true">
          <Abschnittskopf nummer="04" titel="Ablauf" hell />
        </div>

        <h2 id="ablauf-titel" className="display mt-[clamp(2rem,5vw,5rem)] text-[length:var(--text-giga)]">
          So läuft <br />
          es ab
        </h2>

        {/* Schritte */}
        <div data-schritte="" className="relative mt-[clamp(3rem,7vw,7rem)]">
          <div className="hidden h-2 bg-schwarz/10 md:block" aria-hidden="true">
            <div data-balken="" className="h-full origin-left bg-schwarz" />
          </div>
          <ol className="grid grid-cols-1 border-t-2 border-schwarz md:grid-cols-3 md:border-t-0">
            {SCHRITTE.map((s, i) => (
              <li key={s.titel} className={`flex flex-col gap-8 border-b-2 border-schwarz py-8 md:border-b-0 md:py-10 ${i > 0 ? 'md:border-l-2 md:pl-[clamp(1rem,2vw,2rem)]' : ''} md:pr-[clamp(1rem,2vw,2rem)]`}>
                <div className="flex items-start justify-between gap-4">
                  {/* Ziffer: Umriss darunter, Füllung darüber (wird per clip-path aufgedeckt) */}
                  <span className="display relative block text-[clamp(8rem,17vw,17rem)] leading-[0.78]" aria-hidden="true">
                    <span className="umriss start-kontur-fein block">{i + 1}</span>
                    <span data-fuellung="" className="absolute inset-0 block">
                      {i + 1}
                    </span>
                  </span>
                  <span className="label pt-1 text-right text-grau-dunkel">
                    Schritt {String(i + 1).padStart(2, '0')}
                  </span>
                </div>
                <div>
                  <h3 className="display-breit text-[length:var(--text-titel)]">{s.titel}</h3>
                  <p className="mt-3 max-w-[34ch] text-[1.0625rem] leading-[1.5] [font-stretch:100%]">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Anfrage: direkte Wege links, Knopf rechts */}
        <div className="mt-[clamp(3rem,6vw,6rem)] flex flex-col-reverse items-start gap-10 sm:flex-row sm:items-center sm:justify-between">
          <p className="label flex flex-col gap-2 sm:flex-row sm:gap-6">
            <span className="text-grau-dunkel">Direkt</span>
            <a href={`mailto:${site.email}`} className="unterstrichen normal-case">
              {site.email}
            </a>
            <a href={site.instagram} target="_blank" rel="noopener noreferrer" className="unterstrichen normal-case">
              {site.instagramName}
            </a>
          </p>
          <Magnetisch>
            <TLink to="/kontakt/#anfrage" className="knopf" data-cursor="Schreiben">
              Anfrage senden <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </TLink>
          </Magnetisch>
        </div>
      </div>
    </section>
  );
}
