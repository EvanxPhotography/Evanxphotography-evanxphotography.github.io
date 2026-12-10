/* Anfrageformular über Formspree.
 *
 * Ohne JavaScript: ganz normales POST an Formspree (action/method), der Browser prüft
 * die Pflichtfelder selbst (required).
 * Mit JavaScript: eigene Prüfung mit sichtbaren Fehlermeldungen unter den Feldern,
 * Senden per fetch, bei Erfolg weiter zur Danke-Seite (mit Seitenübergang).
 * Klappt das Senden nicht, stehen die Fehler von Formspree da, sonst eine allgemeine
 * Meldung mit der E-Mail-Adresse als Ausweg. */

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { site } from '../data';
import { TLink, useUebergang } from '../components/Uebergang';

type Pflichtfeld = 'name' | 'email' | 'message';
type Fehler = Partial<Record<Pflichtfeld, string>>;
type Zustand = { art: 'bereit' } | { art: 'pruefen'; anzahl: number } | { art: 'sendet' } | { art: 'fehler'; texte: string[]; mail: string; code?: number };

const PFLICHT: Pflichtfeld[] = ['name', 'email', 'message'];
const EMAIL_MUSTER = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Bezeichnungen der Felder, für Fehlermeldungen von Formspree */
const FELDNAMEN: Record<string, string> = { name: 'Name', email: 'E-Mail', datum: 'Datum', anlass: 'Anlass', message: 'Nachricht' };

/** Ein Pflichtfeld prüfen. Leerer Text = alles in Ordnung. */
function pruefeFeld(feld: Pflichtfeld, wert: string) {
  const w = wert.trim();
  if (feld === 'name') return w ? '' : 'Bitte gib deinen Namen ein.';
  if (feld === 'email') {
    if (!w) return 'Bitte gib deine E-Mail-Adresse ein, damit ich dir antworten kann.';
    return EMAIL_MUSTER.test(w) ? '' : 'Diese E-Mail-Adresse ist unvollständig, z. B. name@beispiel.ch.';
  }
  return w ? '' : 'Bitte schreib kurz, worum es geht.';
}

/** Fehlermeldungen aus der JSON-Antwort von Formspree herauslesen */
function formspreeTexte(json: unknown): string[] {
  if (!json || typeof json !== 'object') return [];
  const daten = json as { errors?: { message?: string; field?: string }[]; error?: string };
  if (Array.isArray(daten.errors) && daten.errors.length) {
    return daten.errors.filter((f) => f?.message).map((f) => (f.field && FELDNAMEN[f.field] ? `${FELDNAMEN[f.field]}: ${f.message}` : String(f.message)));
  }
  return typeof daten.error === 'string' && daten.error ? [daten.error] : [];
}

/** mailto-Link, in dem die Nachricht schon drinsteht (falls das Formular nicht geht) */
function mailLink(daten?: FormData) {
  const nachricht = String(daten?.get('message') ?? '').trim();
  const name = String(daten?.get('name') ?? '').trim();
  const teile = [`subject=${encodeURIComponent('Anfrage über evanxphotography.com')}`];
  if (nachricht) teile.push(`body=${encodeURIComponent(nachricht + (name ? `\n\n${name}` : ''))}`);
  return `mailto:${site.email}?${teile.join('&')}`;
}

export default function Formular() {
  const formular = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const gehe = useUebergang();
  // Erst nach dem Hydrieren übernimmt die eigene Prüfung (vorher prüft der Browser)
  const [mitJs, setMitJs] = useState(false);
  const [fehler, setFehler] = useState<Fehler>({});
  const [zustand, setZustand] = useState<Zustand>({ art: 'bereit' });
  const [datumLeer, setDatumLeer] = useState(true);
  const versucht = useRef(false);

  useEffect(() => setMitJs(true), []);

  // Nach einem Sendefehler den Fokus auf die Meldung setzen (der Knopf war deaktiviert)
  useEffect(() => {
    if (zustand.art === 'fehler') statusRef.current?.focus();
  }, [zustand]);

  /** Ein Feld neu prüfen, z. B. beim Verlassen oder während der Korrektur */
  const feldPruefen = (feld: Pflichtfeld, wert: string, nurWennSchonFehler = false) => {
    setFehler((alt) => {
      if (nurWennSchonFehler && !alt[feld]) return alt;
      const text = pruefeFeld(feld, wert);
      if ((alt[feld] ?? '') === text) return alt;
      const neu = { ...alt };
      if (text) neu[feld] = text;
      else delete neu[feld];
      return neu;
    });
  };

  const senden = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (zustand.art === 'sendet') return;
    const form = e.currentTarget;
    const daten = new FormData(form);

    // Pflichtfelder prüfen
    const neu: Fehler = {};
    for (const f of PFLICHT) {
      const text = pruefeFeld(f, String(daten.get(f) ?? ''));
      if (text) neu[f] = text;
    }
    versucht.current = true;
    setFehler(neu);
    const fehlend = PFLICHT.filter((f) => neu[f]);
    if (fehlend.length) {
      setZustand({ art: 'pruefen', anzahl: fehlend.length });
      form.querySelector<HTMLElement>(`[name="${fehlend[0]}"]`)?.focus();
      return;
    }

    setZustand({ art: 'sendet' });
    try {
      const antwort = await fetch(site.formspree, { method: 'POST', body: daten, headers: { Accept: 'application/json' } });
      if (antwort.ok) {
        form.reset();
        setDatumLeer(true);
        gehe('/danke/');
        return;
      }
      const json = await antwort.json().catch(() => null);
      setZustand({ art: 'fehler', texte: formspreeTexte(json), mail: mailLink(daten), code: antwort.status });
    } catch {
      // Kein Netz, Formspree nicht erreichbar oder blockiert
      setZustand({ art: 'fehler', texte: [], mail: mailLink(daten) });
    }
  };

  const sendet = zustand.art === 'sendet';

  // Gemeinsame Eigenschaften der Pflichtfelder: Fehler verknüpfen, live korrigieren
  const pflicht = (feld: Pflichtfeld) => ({
    name: feld,
    required: true,
    'aria-invalid': fehler[feld] ? true : undefined,
    'aria-describedby': fehler[feld] ? `f-${feld}-fehler` : undefined,
    onBlur: (ev: { currentTarget: { value: string } }) => {
      // beim Verlassen nur meckern, wenn schon etwas drinsteht oder schon gesendet wurde
      if (ev.currentTarget.value.trim() || versucht.current) feldPruefen(feld, ev.currentTarget.value);
    },
    onInput: (ev: { currentTarget: { value: string } }) => feldPruefen(feld, ev.currentTarget.value, true),
  });

  return (
    <form
      ref={formular}
      id="anfrage"
      action={site.formspree}
      method="POST"
      noValidate={mitJs}
      onSubmit={senden}
      aria-busy={sendet || undefined}
      className="relative scroll-mt-28"
    >
      <div className="grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2">
        <Feld nummer="01" id="f-name" label="Name" pflicht fehler={fehler.name} feld="name">
          <input id="f-name" type="text" autoComplete="name" placeholder="Vor- und Nachname" className={feldKlassen} {...pflicht('name')} />
        </Feld>

        <Feld nummer="02" id="f-email" label="E-Mail" pflicht fehler={fehler.email} feld="email">
          <input id="f-email" type="email" autoComplete="email" inputMode="email" placeholder="name@beispiel.ch" className={feldKlassen} {...pflicht('email')} />
        </Feld>

        <Feld nummer="03" id="f-datum" label="Datum des Anlasses">
          <input
            id="f-datum"
            name="datum"
            type="date"
            data-leer={datumLeer}
            onChange={(e) => setDatumLeer(!e.currentTarget.value)}
            className={`${feldKlassen} min-h-[3.75rem]`}
          />
        </Feld>

        <Feld nummer="04" id="f-anlass" label="Anlass">
          <input id="f-anlass" name="anlass" type="text" placeholder="z. B. Konzert, Festival, Vereinsfest" className={feldKlassen} />
        </Feld>

        <Feld nummer="05" id="f-nachricht" label="Nachricht" pflicht fehler={fehler.message} feld="message" breit>
          <textarea
            id="f-nachricht"
            rows={7}
            placeholder="Wo findet es statt, wie lange dauert es, brauchst du auch Video?"
            className={`${feldKlassen} min-h-52 resize-y leading-snug`}
            {...pflicht('message')}
          />
        </Feld>
      </div>

      {/* Betreff der E-Mail, die Formspree an Evan schickt */}
      <input type="hidden" name="_subject" value="Neue Anfrage über evanxphotography.com" />

      {/* Honigtopf gegen Spam-Bots: Menschen sehen das Feld nicht, Bots füllen es aus */}
      <div aria-hidden="true" className="absolute h-px w-px overflow-hidden whitespace-nowrap [clip-path:inset(50%)]">
        <label htmlFor="f-gotcha">Dieses Feld leer lassen</label>
        <input id="f-gotcha" type="text" name="_gotcha" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="mt-12 flex flex-col items-start gap-6 border-t-2 border-weiss pt-8 sm:flex-row sm:items-center sm:justify-between">
        <button type="submit" className="knopf disabled:cursor-wait disabled:opacity-80" disabled={sendet} data-cursor={sendet ? undefined : 'Senden'}>
          {sendet ? 'Wird gesendet …' : 'Anfrage senden'}
          {sendet ? <Laeuft /> : <ArrowUpRight className="h-4 w-4" aria-hidden="true" />}
        </button>
        <p className="label max-w-[34ch] text-grau sm:text-right">
          <span className="text-eis" aria-hidden="true">
            *
          </span>{' '}
          Pflichtfeld
        </p>
      </div>

      {/* Statusmeldung: wird vorgelesen, sobald sich der Inhalt ändert */}
      <div ref={statusRef} role="status" aria-live="polite" tabIndex={-1} className="mt-6 empty:mt-0">
        {zustand.art === 'sendet' && <p className="label text-eis">Deine Anfrage wird gesendet …</p>}
        {zustand.art === 'pruefen' && (
          <Meldung titel={zustand.anzahl === 1 ? 'Ein Feld fehlt noch' : `${zustand.anzahl} Felder fehlen noch`}>
            <p>Die markierten Felder brauche ich, um dir antworten zu können.</p>
          </Meldung>
        )}
        {zustand.art === 'fehler' && (
          <Meldung titel="Das Senden hat nicht geklappt">
            {zustand.texte.length > 0 ? (
              <>
                <p>Formspree meldet:</p>
                <ul className="mt-2 list-none space-y-1">
                  {zustand.texte.map((t, i) => (
                    <li key={i} className="before:mr-2 before:content-['—']">
                      {t}
                    </li>
                  ))}
                </ul>
                <p className="mt-3">
                  Du kannst es noch einmal versuchen oder mir direkt an{' '}
                  <a href={zustand.mail} className="unterstrichen font-semibold">
                    {site.email}
                  </a>{' '}
                  schreiben.
                </p>
              </>
            ) : zustand.code ? (
              <p>
                Der Formular-Dienst hat die Anfrage gerade nicht angenommen (Fehler {zustand.code}). Versuch es später noch einmal oder schreib mir direkt an{' '}
                <a href={zustand.mail} className="unterstrichen font-semibold">
                  {site.email}
                </a>
                , deine Nachricht steht dann schon in der E-Mail.
              </p>
            ) : (
              <p>
                Prüf kurz deine Internetverbindung und versuch es noch einmal. Oder schreib mir direkt an{' '}
                <a href={zustand.mail} className="unterstrichen font-semibold">
                  {site.email}
                </a>
                , deine Nachricht steht dann schon in der E-Mail.
              </p>
            )}
          </Meldung>
        )}
      </div>

      <p className="mt-8 max-w-[60ch] text-[0.95rem] leading-relaxed text-grau">
        Die Nachricht wird über Formspree verschickt. Mehr dazu in der{' '}
        <TLink to="/datenschutz/" className="unterstrichen text-weiss">
          Datenschutzerklärung
        </TLink>
        .
      </p>
    </form>
  );
}

// ---------------------------------------------------------------- Teile

/** Gemeinsamer Stil aller Eingabefelder: eckig, 2px Linie, grosse Schrift */
const feldKlassen =
  'feld block w-full rounded-none border-2 border-grau bg-schwarz px-4 py-3.5 text-[1.25rem] text-weiss [font-stretch:100%] placeholder:text-grau transition-[border-color,background-color] duration-200 hover:border-weiss focus:border-eis focus:bg-stahl aria-[invalid=true]:border-weiss aria-[invalid=true]:bg-stahl sm:text-[1.4rem]';

type FeldProps = {
  nummer: string;
  id: string;
  label: string;
  pflicht?: boolean;
  fehler?: string;
  feld?: Pflichtfeld;
  breit?: boolean;
  children: ReactNode;
};

/** Beschriftung, Feld und Fehlermeldung */
function Feld({ nummer, id, label, pflicht, fehler, feld, breit, children }: FeldProps) {
  return (
    <div className={breit ? 'sm:col-span-2' : undefined}>
      <label htmlFor={id} className="label mb-3 flex items-baseline gap-3 text-weiss">
        <span className="text-eis" aria-hidden="true">
          {nummer}
        </span>
        <span>
          {label}
          {pflicht ? (
            <span className="ml-1 text-eis" aria-hidden="true">
              *
            </span>
          ) : (
            <span className="ml-2 text-grau">(optional)</span>
          )}
        </span>
      </label>
      {children}
      {/* Fehlermeldung: per aria-describedby mit dem Feld verknüpft */}
      {feld && (
        <p id={`f-${feld}-fehler`} className={fehler ? 'mt-3 flex items-start gap-2' : 'hidden'}>
          {fehler && (
            <>
              <span className="label grid h-6 w-6 shrink-0 place-items-center bg-weiss text-schwarz" aria-hidden="true">
                !
              </span>
              <span className="pt-0.5 text-[0.95rem] leading-snug text-weiss">{fehler}</span>
            </>
          )}
        </p>
      )}
    </div>
  );
}

/** Kasten für Hinweise unter dem Knopf */
function Meldung({ titel, children }: { titel: string; children: ReactNode }) {
  return (
    <div className="border-2 border-weiss bg-schwarz p-5 text-weiss shadow-[6px_6px_0_var(--color-eis)] sm:p-6">
      <p className="label mb-3 flex items-center gap-3 text-eis">
        <span className="grid h-6 w-6 place-items-center bg-eis text-schwarz" aria-hidden="true">
          !
        </span>
        {titel}
      </p>
      <div className="text-[1.0625rem] leading-relaxed">{children}</div>
    </div>
  );
}

/** Drei Balken, die beim Senden nacheinander aufleuchten (nur Schmuck) */
function Laeuft() {
  return (
    <span className="flex h-3 items-end gap-[3px]" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <span key={i} className="block h-full w-[3px] animate-pulse bg-schwarz" style={{ animationDelay: `${i * 0.15}s` }} />
      ))}
    </span>
  );
}
