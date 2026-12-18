# QA-, Funnel- und Rechts-Review, Stand zu Beginn von Runde 2

Stand: 02.11.2026, unabhängige Prüfung des aktuellen Zustands. Keine Theme-Datei geändert.
Belege (Screenshots, Logs, Skripte): `/private/tmp/claude-501/-Users-manue-Documents-soapsisters/84d4c1cf-dbb3-4fce-b7f3-f2007a28ffe5/scratchpad/sprint2/qa/`
(home-d-*.jpg, home-m-*.jpg, pdp-d-*.jpg, pdp-m-*.jpg, drawer-d/m.jpg, cart-d/m-*.jpg, cart-empty-*.jpg, s320-howto.jpg, kb-*.jpg, flow-log.txt, colors.txt, a11y.txt).
Hinweis: Andere Agenten arbeiten parallel. Während der Prüfung stieg die Testzahl von 162 auf 173 und base.css bekam `--track-display`. Was hier steht, ist der Zustand zum Prüfzeitpunkt.

## Geprüft und in Ordnung

- **Tests:** `node --test test/*.test.mjs` grün (erst 162/162, beim Abschluss 173/173).
- **Seiten:** `/?seite=buehne`, `/` (alte Startseite), alle 9 PDPs und `/cart` liefern 200. Keine JS-Exceptions, keine Konsolenfehler, auf keiner Seite.
- **Ablauf 1440 und 390 mobil:** Start, Karte, PDP Lollipop, "In den Warenkorb", Drawer öffnet mit Fokus im Drawer, Set hinzufügen, `/cart`, Menge +1 (Summe 42,60 € auf 58,50 €), Entfernen, leerer Warenkorb mit Sortenkarten. Alles klappt, `/cart.js` stimmt nach jedem Schritt.
- **Drawer und Tastatur:** Die Fokusfalle läuft im Kreis (Schließen, dann wieder die erste Zeile). Escape schließt, der Fokus geht zurück auf "In den Warenkorb". Sichtbarer Fokus: 3px Plum. Schritt-Buttons 44x44.
- **PDP und Tastatur:** Skip-Link zuerst, die Reihenfolge folgt dem Layout. Fokus sichtbar an Größen-Radios (über das Label), Mengenwähler (über focus-within), Set-Checkboxen und Akkordeons. Die Sticky-Leiste ist versteckt mit `visibility: hidden`, sie bekommt also keinen Fokus.
- **Reduced Motion:** keine Endlos-Animationen, Hero-Blasen ausgeblendet, kein Video, `scroll-behavior: auto`.
- **Kontrast:** Ich habe alle Textknoten auf allen Prüfseiten bei 1440 und 390 gemessen. Kein Wert unter AA. Auf #E08FBC und #21B5EA steht dunkle Schrift.
- **Gedankenstrich:** kein U+2014 und kein U+2013 im gerenderten HTML von 12 Seiten und nirgends im Theme. Treffer gibt es nur als Prüf-Regex in den Tests.
- **Grundpreis und Steuer:** Fast jeder Preis trägt Grundpreis und "inkl. MwSt., zzgl. Versand": Hero, Karten, Set, PDP, Größen, Set-Block, andere Sorten, Drawer, Warenkorb, leerer Warenkorb. Ausnahmen stehen unten.
- **Erfundene Belege:** keine Sterne, kein Review-Schema, die Bewertungs-Sektion ist aus. Keine Haut- oder Wirk-Versprechen. "Günstiger pro kg" lässt sich an den Grundpreisen belegen.
- **Anker:** Alle `#`-Links auf beiden Startseiten und auf den PDPs haben ein Ziel. Die Ziele von `/#shop`, `/#so-gehts`, `/#zubehoer`, `/#ueber-uns`, `/#fragen` und `/#newsletter` gibt es auf `/` und auf `?seite=buehne`.
- **Alte Startseite** `/` rendert ohne Fehler und ohne Querscrollen.
- **Kein Querscrollen** bei 1440 und 390 auf allen Prüfseiten, bei 320 auf allen PDPs und `/cart`.

## Befunde

### Kritisch

1. **Rabatt-Versprechen ohne Grundlage, auf jeder Seite.** In der Ankündigungsleiste steht "10 % auf deine erste Bestellung mit dem Newsletter" (`sections/announcement.liquid` Z. 23, Link `/#newsletter`). facts.md, Abschnitt 5, sagt: "Popup mit 10 % auf die Erstbestellung. Im Shop erst nennen, wenn das Popup live ist." Klaviyo ist nicht verbunden. Dazu kommt ein Bruch im Funnel: Die Zielseite `?seite=buehne` verspricht im Signup "Neue Düfte zuerst" ohne Rabatt. Wer auf die Leiste klickt, findet dort keine 10 %. Nur die alte Startseite sagt "Hol dir 10 %".
   Fix: Standardtext der Meldung leer lassen oder auf die Lieferzeit setzen. Den 10-%-Text erst einschalten, wenn der Klaviyo-Flow mit Code live ist. Dann denselben Text im Signup der Bühne zeigen, mit Bedingungen.

### Wichtig

2. **"200 von Hand beklebte Tiegel, Ladies Wiesn 2026" ohne Freigabe.** Steht im Über-uns-Block der Bühne als große Zahl "200" (home-d-3.jpg, `sections/home-brand.liquid`). facts.md, Abschnitt 5: "Für den Shop nur verwenden, wenn die Kundin es freigibt." Die Zahl ist als Beleg inszeniert.
   Fix: als Einstellung mit leerem Standard anlegen, ausgeblendet bis zur Freigabe. Als Platzhalter listen.

3. **Querscrollen bei 320 px auf der Bühne.** Die Seite wird 345 px breit (`innerWidth` 345 bei 320er Viewport). Die Ursache ist das Wort "AUFSCHÄUMEN" in `.home-howto__verb` mit `font-size: clamp(30px, 2.6vw, 42px)` (home.css Z. 118). Im Schrittraster ist die Spalte nur 163 px breit, das Wort braucht 204 px und wird sichtbar abgeschnitten (s320-howto.jpg).
   Fix: `overflow-wrap: anywhere; hyphens: auto;` und eine kleinere Mindestgröße (zum Beispiel `clamp(24px, 7vw, 42px)`), oder die Spalte unter 360 px untereinander setzen.

4. **Footer-Claim mit Punkt und am Logo klebend.** Im Footer steht "TOGETHER IN CARE." in Pink direkt unter der Wortmarke (home-d-4.jpg). Die Regel sagt: niemals mit Punkt nach TOGETHER IN CARE, und der Claim sitzt klein über der Wortmarke mit Schutzzone X (CI S. 3/4). Das war schon Befund 8 in review-ci.md und ist offen. `theme/assets/logo-wortmarke-claim.svg` liegt bereit, wird aber nirgends benutzt.
   Fix: Footer auf `logo-wortmarke-claim.svg` umstellen oder den Claim ohne Punkt mit Abstand X setzen.

5. **Farben außerhalb der CI auf der Bühne.** Der Scan der berechneten Styles findet Flächenfarben, die nicht in der CI stehen: `#F3C8D2` und ein Verlauf über `#DED4E3` und `#CDE4F1` im Hero (hero.css Z. 11 und 92), `#FBF8F6` (home.css Z. 40, 100, 170, 178), `#EEF3F7` (Z. 122), `#FCE6EE` (Z. 153). Dazu UI-Verläufe in .home-facts, .home-set, Podesten und Blasen, ein Lavendelton in den Hero-Blasen (`rgb(200 170 230)`, hero.css Z. 67) und auf der PDP radiale Verläufe in Galerie, Thumbs, Sorten-Kacheln, Set-Block und "andere Sorten" (colors.txt). Neue harte Regel: nur CI-Farben, keine Pastelltöne, keine Verläufe im UI.
   Fix: alle Flächen auf Tokens aus base.css (`--bg` #EAEDE8, `--surface` #CAC8C4, `--pink`, `--sky`, Weiß). Verläufe nur noch im Foto. Beim Hero den Hintergrund in der Kundin-Abnahme klären, denn das Layout ist freigegeben.

6. **Lollipop-PDP trägt die Marshmallow-Farbe.** "So geht's" auf /products/lollipop ist vollflächig #21B5EA mit Navy-Schrift, darauf der rosa Swirl (pdp-d-1.jpg). Das ist Befund 4 aus review-ci.md und noch offen. CI S. 9/10: Jede Sorte hat ihr eigenes Paar.
   Fix: Hintergrund an `--p-bg`/`--p-ink` der Sorte koppeln.

7. **Headlines in Ostrich Sans noch eng gesperrt.** Negatives Letter-Spacing messe ich bei `.hero-stage__title` (-0.01em, 90 px), `.pdp__name` (-0.01em, pdp.css Z. 52) und `.page__title` "DEIN WARENKORB" (-1 px bei 100 px). CI S. 5 zeigt Ostrich offen gesperrt. Der neue Token `--track-display: .055em` greift bei diesen drei noch nicht.
   Fix: `letter-spacing: var(--track-display)` auch in hero.css, pdp.css und auf den Seitentiteln.

8. **Volle INCI-Liste fehlt auf der Produktseite.** Die Startseite zeigt alle drei INCI-Listen. Die PDPs zeigen nur Aloe und Mandelöl (lollipop.html: 0 Treffer für "Sodium Cocoyl"). `sections/pdp-ingredients.liquid` liest nur `product.metafields.soapsister.inci` und hat keinen Fallback. Die Vorschau reicht dieses Metafeld nicht durch (`preview/shopify.mjs` Z. 26 kennt nur scent und colour). Im Live-Shop fehlt die Liste also, bis jemand das Metafeld anlegt. Auf der Seite, auf der gekauft wird, gehört die vollständige Liste zu den wesentlichen Eigenschaften.
   Fix: Metafeld `soapsister.inci` als Pflicht in die Setup-Liste aufnehmen. Bis dahin einen Block mit dem INCI-Text je Sorte als Einstellung anbieten, wie auf der Startseite. Tippfehler aus dem Datenblatt ("Lauryl -Sulfosuccinate") bereinigen, wie in den Startseiten-Settings schon geschehen.

9. **Preis in der Sticky-Leiste ohne Steuerhinweis, Warenkorb mobil auch.** PDP-Sticky: "Lollipop (63,60 € / kg)" und Button "250 g in den Warenkorb, 15,90 €", aber ohne "inkl. MwSt." (lollipop.html, `#ProductSticky-main`). Warenkorb mobil: Die Leiste `.cart-page__bar` zeigt "Zwischensumme 42,60 €" ohne Steuerhinweis (cart-m-0.jpg). Die Regel lautet: jeder Preis mit Grundpreis und Steuerhinweis.
   Fix: `tax-note` klein in beide Leisten setzen, zum Beispiel unter dem Grundpreis.

### Klein

10. **Set auf der PDP legt eine zweite Mousse in den Warenkorb.** Nach "In den Warenkorb" und dann "Set in den Warenkorb" sind 2 Tiegel Lollipop, 1 Schwamm und 1 Ente im Warenkorb (`/cart.js` in flow-log.txt). Wer schon den Tiegel hat und nur das Set vervollständigen will, zahlt einen zweiten Tiegel. Der Drawer bietet Schwamm und Ente schon einzeln an.
    Fix: Liegt die Mousse schon im Warenkorb, den Set-Button nur Schwamm und Ente hinzufügen lassen und das so beschriften ("Schwamm und Ente dazu").

11. **Dieselben Sätze mehrfach auf einer Seite.** Auf der Bühne kommt "Franken" 5x vor (Hero-Subline, Faktenleiste, "Aus Franken", Über-uns-Headline, Text), "Aloe-Vera-Saft und Mandelöl" 3x und "München" 4x. Auf der Lollipop-PDP kommt "Fingerspitze" 5x vor, "1 bis 3 Werktage" 4x. Die Größen-Antwort "250 g und 75 g" steht auf der Startseite zweimal (Shop-Intro und FAQ). FAQ und So geht's sind zwischen Startseite und PDP fast wörtlich gleich, aber zwei verschiedene Bauteile (Akkordeon gegen offene Liste, home-d-3.jpg gegen pdp-d-2.jpg).
    Fix: jede Aussage einmal pro Seite. Ein FAQ-Bauteil für beide Seiten, auf der PDP nur die kaufnahen Fragen.

12. **Neue Fotos, Logos und Freisteller noch nicht verbaut.** Von 48 `photo-*.webp` und 4 `logo-*.svg` rendert keine Seite eine einzige Datei. Der Hero zeigt weiter die gelbe Ente und die gelben Kugeln (home-d-0.jpg, Befund 6 in review-ci.md). Die Bildwelt der CI (Menschen, Lifestyle, S. 12/13) fehlt also weiter.
    Fix: Slots laut photos-manifest.md belegen, die Logo-SVGs in Footer und Header nutzen. Den Hero nur nach Storyboard-Freigabe tauschen.

13. **Zielgrößen unter 44 px.** Footer-Links 237x34, "Nach oben" 57x22, Menü-Button mobil 35x46, Nav-Link "Sorten" 42x46, Ankündigungslink 282x26, Set-Teile-Links auf der Bühne 22 px hoch. Inline-Links im Fließtext ("Versand" 44x18) sind ausgenommen.
    Fix: `min-height: 44px` bzw. Padding für Footer-Listen, "Nach oben", Menü-Toggle und Ankündigungslink.

14. **Drawer mobil sagt "Versand" doppelt.** "Versand wird im Checkout berechnet. inkl. MwSt., zzgl. Versand" steht in einer Zeile (drawer-m.jpg).
    Fix: den ersten Satz streichen oder den Hinweis auf "inkl. MwSt., Versand wird im Checkout berechnet" zusammenziehen.

15. **Firmenangabe im Footer ungeklärt.** Im Footer steht "Soapsister, Adolf-Kolping-Str. 9, 80336 München". Laut facts.md (Abschnitt 2) widersprechen sich die Quellen: GmbH laut Etikett und Widerrufsformular, Einzelunternehmen laut Impressum-Checkliste. Kein Fehler im Code, aber vor dem Launch zu klären.

## Nur in der Vorschau, kein Theme-Fehler

- `/policies/*`, `/pages/widerruf`, `/collections/duschmousse`, `/collections/zubehoer` und `/collections/all` (Link im leeren Warenkorb) geben in der Vorschau 404. In Shopify gibt es diese Routen.
- `/cart.js` der Vorschau liefert kein `handle`, und `<title>` ist überall "Soapsister". Shopify liefert beides.
- Preise sind laut facts.md Platzhalter (nur 15,90 € liegt in Stefans Rahmen von 15 bis 16 €).

## Bitte an andere

- **hero:** 5 (Hintergrund, Blasen), 7 (Tracking), 12 (Bild nur nach Storyboard-Freigabe).
- **home:** 2, 3, 5, 11.
- **pdp:** 6, 7, 8, 9 (Sticky), 10, 11.
- **cart:** 7 (Seitentitel), 9 (mobile Leiste), 14.
- **Layout und Footer:** 1 (Ankündigung), 4, 13.
- **Kundin fragen:** 10-%-Angebot und Start des Popups (1), Freigabe Ladies Wiesn (2), INCI final und Metafeld (8), Rechtsform (15).
