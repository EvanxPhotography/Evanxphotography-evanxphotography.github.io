/* Kontakt
 * 1. Titel und kurzer Einstieg
 * 2. Direktkontakte als grosse Zeilen (E-Mail, Instagram, WhatsApp nur wenn eingetragen)
 * 3. Anfrageformular (Formspree), id="anfrage" – Ziel aller "Anfrage senden"-Links
 * 4. Häufige Fragen als Akkordeon */

import { ArrowUpRight } from 'lucide-react';
import Titel, { Kennung } from '../inhalt/Titel';
import Formular from '../inhalt/Formular';
import Fragen from '../inhalt/Fragen';
import { site } from '../data';
import '../inhalt/inhalt.css';

/** WhatsApp-Link aus seiten.json: ganzer Link oder nur Nummer (+41 …) */
function whatsappLink(wert: string) {
  if (/^https?:\/\//.test(wert)) return wert;
  return `https://wa.me/${wert.replace(/[^\d]/g, '').replace(/^00/, '')}`;
}

type Direktweg = { art: string; wert: string; href: string; extern?: boolean };

const WEGE: Direktweg[] = [
  { art: 'E-Mail', wert: site.email, href: `mailto:${site.email}` },
  { art: 'Instagram', wert: site.instagramName, href: site.instagram, extern: true },
  ...(site.whatsapp ? [{ art: 'WhatsApp', wert: site.whatsapp, href: whatsappLink(site.whatsapp), extern: true }] : []),
];

export default function Kontakt() {
  return (
    <>
      {/* ---------------------------------------------------------------- Kopf */}
      <section className="relative overflow-hidden pt-32 pb-16 sm:pt-40 sm:pb-24">
        <div className="raster-linien absolute inset-0" aria-hidden="true" />
        <div className="rand relative">
          <Kennung nummer="05/05" titel="Kontakt" />
          <div className="mt-10 grid grid-cols-12 items-end gap-x-4 gap-y-10 sm:mt-14">
            <Titel text="Kontakt" zeilen={[{ text: 'Kontakt' }]} className="col-span-12 text-[clamp(5rem,25vw,8rem)] sm:text-[clamp(7rem,21vw,22rem)] xl:col-span-9 xl:text-[clamp(9rem,17.5vw,22rem)]" />
            <p className="col-span-12 max-w-[30ch] text-[length:var(--text-lead)] leading-snug [font-stretch:95%] sm:col-span-8 xl:col-span-3 xl:pb-[0.35em]">
              Schreib mir, was du planst und wann es stattfindet. <span className="text-eis">Ich melde mich so schnell wie möglich.</span>
            </p>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- Direkt */}
      <section aria-labelledby="direkt-titel" className="rand pb-20 sm:pb-28">
        <Kennung nummer="01" titel="Direkt" titelAs="h2" titelId="direkt-titel" />
        <ul className="mt-6 border-t-2 border-weiss">
          {WEGE.map((w) => (
            <li key={w.art} className="border-b-2 border-weiss">
              <a
                href={w.href}
                {...(w.extern ? { target: '_blank', rel: 'noopener' } : {})}
                className="group relative flex items-center gap-4 overflow-hidden py-6 sm:gap-8 sm:py-8"
              >
                {/* hellblaue Fläche fährt beim Darüberfahren von links herein */}
                <span
                  className="absolute inset-0 origin-left scale-x-0 bg-eis transition-transform duration-500 ease-[var(--ease-schnitt)] group-hover:scale-x-100 group-focus-visible:scale-x-100"
                  aria-hidden="true"
                />
                <span className="relative flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-baseline sm:gap-8 sm:pl-0 sm:group-hover:pl-6">
                  <span className="label w-32 shrink-0 text-grau transition-colors group-hover:text-grau-dunkel group-focus-visible:text-grau-dunkel">{w.art}</span>
                  <span className="min-w-0 text-[clamp(1.45rem,4.6vw,4.75rem)] leading-[0.95] font-extrabold tracking-[-0.01em] break-words [font-stretch:72%] transition-[color,transform] duration-500 ease-[var(--ease-raus)] group-hover:translate-x-2 group-hover:text-schwarz group-focus-visible:text-schwarz">
                    {w.wert}
                  </span>
                </span>
                <span className="relative grid h-11 w-11 shrink-0 place-items-center border-2 border-current transition-colors group-hover:border-schwarz group-hover:text-schwarz group-focus-visible:text-schwarz sm:mr-6 sm:h-14 sm:w-14">
                  <ArrowUpRight className="h-5 w-5 transition-transform duration-300 group-hover:rotate-45 sm:h-6 sm:w-6" aria-hidden="true" />
                </span>
                {w.extern && <span className="sr-only">(öffnet in einem neuen Tab)</span>}
              </a>
            </li>
          ))}
        </ul>
        {/* TODO: WhatsApp-Nummer in src/data/seiten.json bei "whatsapp" eintragen, falls gewünscht (z. B. "+41 79 123 45 67"). Leer = nicht angezeigt. */}
      </section>

      {/* ---------------------------------------------------------------- Formular */}
      <section aria-labelledby="anfrage-titel" className="relative bg-stahl">
        <div className="raster-linien absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="rand relative grid grid-cols-12 gap-x-4 gap-y-12 py-20 sm:py-28">
          <div className="col-span-12 lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <Kennung nummer="02" titel="Formular" />
              <h2 id="anfrage-titel" className="display mt-8 text-[length:var(--text-display)]">
                Anfrage
              </h2>
              <p className="mt-6 max-w-[34ch] text-[1.0625rem] leading-relaxed text-grau">
                Felder mit <span className="text-eis">*</span> musst du ausfüllen.
              </p>
            </div>
          </div>
          <div className="col-span-12 lg:col-span-8">
            <Formular />
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- Fragen */}
      <section aria-labelledby="fragen-titel" className="rand grid grid-cols-12 gap-x-4 gap-y-10 py-24 sm:py-32">
        <div className="col-span-12 lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <Kennung nummer="03" titel="FAQ" />
            <h2 id="fragen-titel" className="display mt-8 text-[length:var(--text-display)]">
              Häufige
              <br />
              <span className="umriss">Fragen</span>
            </h2>
          </div>
        </div>
        <div className="col-span-12 lg:col-span-8">
          <Fragen />
        </div>
      </section>
    </>
  );
}
