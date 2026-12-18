# SOAP SISTER Theme: Stand für Manuel (03.11.2026, morgens)

## Ansehen

- Live-Vorschau im WLAN des Macs (Mac muss an sein, Server läuft): http://192.168.0.121:4173/?seite=buehne
  - Produktseiten: /products/lollipop, /products/coconut, /products/marshmallow, /products/ente-blau
  - Warenkorb: /cart (der Warenkorb funktioniert in der Vorschau)
- Teilbare Datei ohne Server: export/soapsister-buehne-v2-entwurf.html (5 MB, nur Startseite, Warenkorb und Formulare abgeschaltet, Banner "Entwurf")
- Nichts ist live, nichts ist in Shopify hochgeladen.

## Was über Nacht passiert ist (Runde 3 und 4)

- Typo strikt nach CI: vier Rollen (Headline, Subline, Body, Micro), ein Button-Stil, alle Werte aus dem CI-PDF gemessen.
- Headline-Schrift "Soap Display": Die freie Ostrich Sans hatte kein Ä, Ö, Ü und €. Diese Zeichen sind jetzt aus den Ostrich-Formen ergänzt (OFL-Lizenz erlaubt das unter eigenem Namen).
- Nur CI-Farben, Kontraste geprüft. Weiß auf Rosa und Weiß auf Hellblau sind gesperrt (zu schwach lesbar).
- Raus: 10-%-Versprechen, "96 % natürlich", "auf jedem Tiegel", "Fingerspitze", Rabattcode-Hinweis.
- Jeder Preis hat MwSt.-Hinweis und Grundpreis (PAngV), auch auf der alten Startseite.
- Alle Tippflächen am Handy sind mindestens 44 px groß, auf 320 px bricht kein Wort mitten durch, und nirgends lässt sich die Seite seitlich verschieben.
- Die 3 So-geht's-Videos sind eingebaut, die Pause-Taste ist überall gleich.
- Set-Logik: Was schon im Warenkorb liegt, wird nicht doppelt hinzugefügt.
- Tests: 259 von 259 grün.
- Prüfberichte: review-qa-r3.md, review-ci-r3.md, review-final-r4.md (in diesem Ordner).

## Offene Kleinigkeiten (nicht dringend)

- Die Set-Überschrift bricht bei 320 px nach "FEELGOOD-" um.
- Der Nav-Link "SORTEN" ist auf dem Desktop 41 px statt 44 px breit.
- Bei Zubehör steht die Farbe in Drawer und Warenkorb doppelt ("Badeente Blau", darunter "Blau").
- In einigen Headline-Regeln steht noch automatische Silbentrennung. Im Moment bricht nichts, bei längeren Texten könnte es wieder passieren.

## Fragen an Veronika / Stefan

1. Verkaufspreise (im Datenblatt stehen nur Einkaufspreise; im Shop stehen Platzhalter 15,90 / 6,90 / 4,90 / 5,90 €).
2. Feelgood-Set: Inhalt und Preis.
3. Versandkosten und ab wann Gratisversand.
4. Rechtsform (GmbH oder Einzelunternehmen) für Impressum und Herstellerangabe (GPSR).
5. Welche INCI-Liste ist final (Datenblatt und Etikett weichen ab)?
6. Hat die echte Ente den SOAP-SISTER-Aufdruck? Im Shop kommt sie im Moment mit und ohne vor.
7. Ist der Warnhinweis "Nicht zum Verzehr geeignet ..." so freigegeben (Etikett oder Sicherheitsbewertung)?
8. Gramm oder Milliliter, Gewichte der Artikel.
9. Pantone 2895 oder 2985.
10. Farbe der Coconut-Mousse.
11. Shop-E-Mail, Newsletter-Tool (Mailchimp oder Klaviyo).
12. AGB und Rechtstexte.
13. Trade Gothic als Webfont (Harold Lazaro). Bis dahin läuft eine freie Ersatzschrift, der Wechsel ist eine Zeile in drei Dateien. Gleich mitfragen: OstrichSans-Heavy mit Umlauten.

## Entscheidungen für dich

- Soll die neue Bühnen-Startseite die Standard-Startseite werden (index.buehne.json wird index.json)?
- Sollen diese Entscheidungen ins Globalist OS?
  - Die Headline-Schrift ist "Soap Display".
  - Es gibt einen Button-Stil.
  - Weiß auf Rosa und Weiß auf Hellblau ist gesperrt.
  - "96 %" bleibt raus, bis es einen Nachweis gibt.

  Bisher ist nichts eingetragen.

## Artlist

- Verbraucht im Sprint: Fotos 7.680 Credits, Videos 1.200 Credits. Über Nacht wurde nichts Neues erzeugt.
- In der Artlist-Historie stehen zwei Erzeugungen, die nicht von uns sind (9.000 und 1.800 Credits, gegen 16:31 bis 16:36, Multi-to-Video). Bitte prüfen, wer das war.
