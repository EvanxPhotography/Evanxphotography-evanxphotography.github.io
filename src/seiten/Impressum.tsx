/* Impressum: Betreiber, Haftung, Links, Urheberrecht.
 * Text aus der bisherigen Website übernommen, Gestaltung siehe inhalt/Rechtstext.tsx. */

import Rechtstext, { Adresse, type Abschnitt } from '../inhalt/Rechtstext';
import { site } from '../data';

const ANSCHRIFT = [site.name, 'Hauptstrasse 114', '8274 Tägerwilen', 'Schweiz'];

const ABSCHNITTE: Abschnitt[] = [
  {
    id: 'betreiber',
    titel: 'Betreiber',
    inhalt: <Adresse zeilen={ANSCHRIFT} email={site.email} />,
  },
  {
    id: 'haftung',
    titel: 'Haftungsausschluss',
    inhalt: (
      <p>
        Die Inhalte dieser Website wurden mit grösstmöglicher Sorgfalt erstellt. Für die Richtigkeit, Vollständigkeit und Aktualität der Inhalte kann jedoch keine
        Gewähr übernommen werden. Haftungsansprüche gegen den Betreiber dieser Website wegen Schäden materieller oder immaterieller Art, die aus dem Zugriff oder der
        Nutzung bzw. Nichtnutzung der veröffentlichten Informationen, durch Missbrauch der Verbindung oder durch technische Störungen entstanden sind, werden
        ausgeschlossen.
      </p>
    ),
  },
  {
    id: 'links',
    titel: 'Links',
    inhalt: (
      <p>
        Verweise und Links auf Websites Dritter liegen ausserhalb meines Verantwortungsbereichs. Es wird jegliche Verantwortung für solche Websites abgelehnt. Der
        Zugriff und die Nutzung solcher Websites erfolgen auf eigene Gefahr.
      </p>
    ),
  },
  {
    id: 'urheberrecht',
    titel: 'Urheberrecht',
    inhalt: (
      <p>
        Die Inhalte und Werke auf dieser Website, insbesondere alle Fotos, sind urheberrechtlich geschützt und dürfen ohne ausdrückliche Zustimmung des
        Seitenbetreibers nicht verwendet werden. Beiträge Dritter sind als solche gekennzeichnet.
      </p>
    ),
  },
  {
    id: 'kontakt',
    titel: 'Kontakt',
    inhalt: (
      <p>
        Bei Fragen zum Impressum oder zur Website schreib mir an <a href={`mailto:${site.email}`}>{site.email}</a>.
      </p>
    ),
  },
];

export default function Impressum() {
  return <Rechtstext titel="Impressum" zeilen={[{ text: 'Impressum' }]} abschnitte={ABSCHNITTE} />;
}
