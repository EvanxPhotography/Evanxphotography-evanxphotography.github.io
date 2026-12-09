/* Datenschutzerklärung.
 * Grundlage ist der Text der bisherigen Website, angepasst an die neue Technik:
 * Hosting über GitHub Pages, alles (auch Schriften) wird von der eigenen Domain geladen,
 * keine Cookies. Besucherstatistik mit GoatCounter (Open Source, ohne Cookies) nur mit Zustimmung
 * über den Hinweis in components/StatistikHinweis.tsx; die Antwort steht im lokalen Speicher.
 * Das gilt, solange in seiten.json eine Adresse unter "goatcounter" steht, sonst fällt es weg.
 * Wenn sich daran etwas ändert (z. B. eingebettete Videos), hier nachführen. */

import Rechtstext, { Adresse, type Abschnitt } from '../inhalt/Rechtstext';
import { EinstellungenKnopf } from '../components/StatistikHinweis';
import { site } from '../data';

const STAND = 'Dezember 2026';
const ANSCHRIFT = [site.name, 'Hauptstrasse 114', '8274 Tägerwilen', 'Schweiz'];

// Geprüfte Adressen der Datenschutzerklärungen (Dezember 2026)
const GITHUB_DATENSCHUTZ = 'https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement';
const FORMSPREE_DATENSCHUTZ = 'https://formspree.io/legal/privacy-policy/';
const GOATCOUNTER_DATENSCHUTZ = 'https://www.goatcounter.com/privacy';
const GOATCOUNTER_QUELLCODE = 'https://github.com/arp242/goatcounter';

const mitWhatsapp = Boolean(site.whatsapp);
const mitStatistik = Boolean(site.goatcounter);
/** Knopf, der im Fliesstext wie ein Link aussieht */
const LINKKNOPF = 'text-left underline decoration-1 underline-offset-[0.22em] hover:decoration-2';

const ABSCHNITTE: Abschnitt[] = [
  {
    id: 'verantwortlich',
    titel: 'Verantwortliche Stelle',
    inhalt: <Adresse zeilen={ANSCHRIFT} email={site.email} />,
  },
  {
    id: 'allgemein',
    titel: 'Allgemeine Hinweise zur Datenverarbeitung',
    inhalt: (
      <p>
        Ich verarbeite personenbezogene Daten nur, soweit dies für den Betrieb dieser Website, zur Bearbeitung von Anfragen und zur technischen Sicherheit
        erforderlich ist.{mitStatistik && ' Dazu kommt, nur mit deiner Zustimmung, eine Besucherstatistik ohne Cookies (siehe «Besucherstatistik»).'}
      </p>
    ),
  },
  {
    id: 'hosting',
    titel: 'Hosting über GitHub Pages',
    inhalt: (
      <>
        <p>
          Diese Website wird über GitHub Pages bereitgestellt, einen Dienst von GitHub, Inc. mit Sitz in den USA. Beim Aufruf der Website verarbeitet GitHub
          technisch notwendige Daten (z. B. IP-Adresse, Datum und Uhrzeit, angeforderte Seite, Browser-Informationen), um die Website bereitzustellen und die
          Systemsicherheit zu gewährleisten.
        </p>
        <p>Dabei kann es zu einer Übermittlung personenbezogener Daten in die USA kommen.</p>
        <p>
          Weitere Informationen findest du in der Datenschutzerklärung von GitHub:{' '}
          <a href={GITHUB_DATENSCHUTZ} rel="noreferrer" target="_blank">
            docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement
          </a>
        </p>
        <p>Diese Website nutzt aus Sicherheitsgründen eine SSL- bzw. HTTPS-Verschlüsselung.</p>
      </>
    ),
  },
  {
    id: 'eigene-dateien',
    titel: 'Schriften, Skripte und Bilder',
    inhalt: (
      <p>
        Die Schriften (Archivo und IBM Plex Mono), Skripte und Bilder werden direkt von dieser Website geladen, nicht von fremden Servern. Beim Besuch werden also
        keine Daten an Schriften- oder Skriptanbieter übertragen.
        {mitStatistik &&
          ' Auch der Zähler für die Besucherstatistik liegt auf dieser Website. Er wird nur geladen, wenn du zustimmst, und meldet dann die Seitenaufrufe an GoatCounter (siehe «Besucherstatistik»).'}
      </p>
    ),
  },
  {
    id: 'formular',
    titel: 'Kontaktformular (Formspree)',
    inhalt: (
      <>
        <p>
          Wenn du das Kontaktformular nutzt, werden die eingegebenen Daten (Name, E-Mail, Datum, Anlass, Nachricht) zur Bearbeitung deiner Anfrage verarbeitet.
        </p>
        <p>
          Das Formular wird über den Dienst Formspree eingebunden (Form Endpoint: formspree.io). Dabei werden die Formulardaten an Formspree übermittelt und dort
          verarbeitet.
        </p>
        <p>Es kann dabei zu einer Übermittlung personenbezogener Daten in Drittländer, insbesondere die USA, kommen.</p>
        <p>
          Weitere Informationen findest du in der Datenschutzerklärung von Formspree:{' '}
          <a href={FORMSPREE_DATENSCHUTZ} rel="noreferrer" target="_blank">
            formspree.io/legal/privacy-policy
          </a>
        </p>
      </>
    ),
  },
  {
    id: 'direkt',
    titel: mitWhatsapp ? 'Kontakt per E-Mail, Instagram oder WhatsApp' : 'Kontakt per E-Mail oder Instagram',
    inhalt: (
      <>
        <p>Bei direkter Kontaktaufnahme werden deine Angaben zur Bearbeitung deiner Anfrage und für mögliche Rückfragen gespeichert und verwendet.</p>
        <p>
          Bei Kontaktaufnahme über Instagram{mitWhatsapp ? ' oder WhatsApp' : ''} gelten zusätzlich die Datenschutzbestimmungen von{' '}
          {mitWhatsapp ? 'Instagram bzw. WhatsApp' : 'Instagram'} und Meta.
        </p>
      </>
    ),
  },
  {
    id: 'externe-links',
    titel: 'Externe Links und Plattformen',
    inhalt: (
      <p>
        Diese Website enthält Links zu externen Plattformen (z. B. Instagram{mitWhatsapp ? ', WhatsApp' : ''}). Beim Anklicken gelten die Datenschutzbestimmungen
        der jeweiligen Anbieter.
      </p>
    ),
  },
  ...(mitStatistik
    ? [
        {
          id: 'statistik',
          titel: 'Besucherstatistik',
          inhalt: (
            <>
              <p>
                Wenn du im Hinweis beim ersten Besuch zustimmst, zähle ich mit GoatCounter, wie oft die Website besucht wird und welche Seiten aufgerufen werden.
                Ohne deine Zustimmung wird der Zähler nicht geladen und nichts gezählt.
              </p>
              <p>
                GoatCounter ist Open-Source-Software: Der Quellcode ist öffentlich, man kann also nachprüfen, was der Zähler macht (
                <a href={GOATCOUNTER_QUELLCODE} rel="noreferrer" target="_blank">
                  github.com/arp242/goatcounter
                </a>
                ). Betreiber von goatcounter.com ist Martin Tournoij in Irland, die Daten liegen auf Servern der Hetzner Online GmbH in Finnland und Deutschland.
              </p>
              <p>
                Bei jedem Seitenaufruf sendet der Zähler die Adresse und den Titel der Seite, die vorher besuchte Seite und die Bildschirmbreite. Wie bei jedem Aufruf
                einer Website kommen deine IP-Adresse und die Angaben deines Browsers (Browser, Betriebssystem, Sprache) mit.
              </p>
              <p>
                Gespeichert werden nur zusammengefasste Zahlen, zum Beispiel Aufrufe pro Seite und Stunde, woher die Besucher kamen, Browser, Betriebssystem, Sprache,
                Bildschirmbreite und Land. Das Land wird aus der IP-Adresse bestimmt. Deine IP-Adresse und die vollständigen Browser-Angaben werden nicht gespeichert.
                Damit ein Besuch nicht doppelt zählt, erkennt GoatCounter wiederholte Aufrufe während 8 Stunden. IP-Adresse und Browser-Angaben bleiben dafür nur im
                Arbeitsspeicher und kommen nie auf eine Festplatte oder in eine Datenbank.
              </p>
              <p>
                GoatCounter setzt keine Cookies. Deine Auswahl kannst du jederzeit ändern:{' '}
                <EinstellungenKnopf className={LINKKNOPF}>Statistik-Einstellungen öffnen</EinstellungenKnopf>
              </p>
              <p>
                Mehr dazu in der Datenschutzerklärung von GoatCounter:{' '}
                <a href={GOATCOUNTER_DATENSCHUTZ} rel="noreferrer" target="_blank">
                  goatcounter.com/privacy
                </a>
              </p>
            </>
          ),
        },
      ]
    : []),
  {
    id: 'cookies',
    titel: mitStatistik ? 'Cookies und lokaler Speicher' : 'Cookies und Tracking',
    inhalt: mitStatistik ? (
      <p>
        Diese Website setzt keine Cookies. Im lokalen Speicher deines Browsers steht nur deine Antwort zur Besucherstatistik («ja» oder «nein»), damit die Frage
        nicht bei jedem Besuch kommt. Du kannst sie jederzeit ändern oder in deinem Browser löschen:{' '}
        <EinstellungenKnopf className={LINKKNOPF}>Statistik-Einstellungen öffnen</EinstellungenKnopf>
      </p>
    ) : (
      <p>
        Auf dieser Website werden keine Cookies gesetzt und keine Analyse- oder Tracking-Tools eingesetzt. Die Website speichert auch sonst nichts in deinem
        Browser.
      </p>
    ),
  },
  {
    id: 'speicherdauer',
    titel: 'Speicherdauer',
    inhalt: (
      <p>
        Personenbezogene Daten werden nur so lange gespeichert, wie es für die genannten Zwecke erforderlich ist oder gesetzliche Aufbewahrungsfristen bestehen.
      </p>
    ),
  },
  {
    id: 'rechte',
    titel: 'Deine Rechte',
    inhalt: (
      <>
        <p>
          Du hast im Rahmen des anwendbaren Datenschutzrechts das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung sowie gegebenenfalls
          Widerspruch gegen die Verarbeitung deiner Daten.
        </p>
        <p>
          Schreib mir dafür an <a href={`mailto:${site.email}`}>{site.email}</a>.
        </p>
      </>
    ),
  },
];

export default function Datenschutz() {
  return (
    <Rechtstext
      titel="Datenschutzerklärung"
      zeilen={[{ text: 'Datenschutz-' }, { text: 'erklärung', className: 'umriss-eis' }]}
      stand={STAND}
      abschnitte={ABSCHNITTE}
    />
  );
}
