/* Riesiger Seitentitel aus einzelnen Zeilen und die nummerierte Kennung darüber.
 *
 * Titel: Screenreader lesen nur den Klartext (text), die gestalteten Zeilen sind für
 * sie versteckt. So bleibt der Titel ein sauberer Satz, auch wenn er optisch in Stücke,
 * Umrisse und Einrückungen zerlegt ist. */

import { Fragment, type ElementType, type ReactNode } from 'react';
import { Reveal } from '../components/bewegt';
import './inhalt.css';

export type TitelZeile = {
  text: string;
  /** zusätzliche Klassen für diese Zeile, z. B. "umriss-eis pl-[20%]" */
  className?: string;
};

type Props = {
  /** Klartext für Screenreader und Suchmaschinen */
  text: string;
  zeilen: TitelZeile[];
  as?: ElementType;
  className?: string;
  /** Verzögerung der ersten Zeile in Sekunden */
  verzoegerung?: number;
};

export default function Titel({ text, zeilen, as: Tag = 'h1', className = '', verzoegerung = 0 }: Props) {
  return (
    <Tag className={`display ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="titel-zeilen block">
        {zeilen.map((z, i) => (
          <Fragment key={i}>
            {/* Leerzeichen zwischen den Zeilen, damit kopierter Text nicht zusammenklebt */}
            {i > 0 && ' '}
            <Reveal as="span" art="zeichen" sofort aria-hidden="true" verzoegerung={verzoegerung + i * 0.09} className={`block ${z.className ?? ''}`}>
              {z.text}
            </Reveal>
          </Fragment>
        ))}
      </span>
    </Tag>
  );
}

type KennungProps = {
  nummer: string;
  titel: ReactNode;
  /** rechts aussen, z. B. Stand oder Ort */
  children?: ReactNode;
  hell?: boolean;
  className?: string;
  /** Element für den Titel, z. B. "h2", wenn die Kennung die Überschrift des Abschnitts ist */
  titelAs?: ElementType;
  titelId?: string;
};

/** Kopf über einem Titel oder Abschnitt: "04 ——— ÜBER MICH ……… Zusatz" */
export function Kennung({ nummer, titel, children, hell = false, className = '', titelAs: TitelTag = 'span', titelId }: KennungProps) {
  return (
    <div className={`label flex items-center gap-3 sm:gap-4 ${hell ? 'text-schwarz' : 'text-weiss'} ${className}`}>
      <span className={hell ? 'text-schwarz' : 'text-eis'} aria-hidden="true">
        {nummer}
      </span>
      <span className={`h-px w-8 shrink-0 sm:w-16 ${hell ? 'bg-schwarz' : 'bg-weiss/50'}`} aria-hidden="true" />
      <TitelTag id={titelId} className="label shrink-0">
        {titel}
      </TitelTag>
      {children && (
        <>
          <span className={`h-px min-w-4 flex-1 ${hell ? 'bg-schwarz/25' : 'bg-linie'}`} aria-hidden="true" />
          <span className={`min-w-0 text-right ${hell ? 'text-grau-dunkel' : 'text-grau'}`}>{children}</span>
        </>
      )}
    </div>
  );
}
