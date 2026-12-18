# CI-Review Runde 2: Shop streng gegen den CI-Guide

Stand: 02.11.2026, unabhängige Prüfung, keine Theme-Datei geändert.
Quelle CI: ci.pdf (13 Seiten, alle gelesen) und Colour-Codes Enten (1 Seite).
Geprüft: /?seite=buehne, /products/lollipop, /products/marshmallow, /products/coconut, /products/ente-rosa, Warenkorb leer und gefüllt, Drawer leer und gefüllt, jeweils 1440 und 390 (mobile:true).
Screenshots und Rohdaten: `/private/tmp/claude-501/-Users-manue-Documents-soapsisters/84d4c1cf-dbb3-4fce-b7f3-f2007a28ffe5/scratchpad/sprint2/ci-r2/` (home-1440.jpg, home-390.jpg, lollipop-*, marshmallow-*, coconut-*, ente-rosa-*, cart-*, cart-filled-*, drawer-*, drawer-filled-*, audit.json mit allen berechneten Farben und Schriftrollen je Seite, types.txt, Skripte audit.mjs, filled.mjs, contrast.mjs).

## Messergebnis in Zahlen

- Farben: Alle berechneten Werte von color, background-color, border-color, box-shadow und SVG-fill auf allen Seiten und beiden Breiten liegen in der CI-Palette (#EAEDE8, #CAC8C4, #E08FBC, #751F65, #21B5EA, #1D3F51, #7F8486, #F2619D, #375DA8, #1D1D1B, #FFFFFF). Einzige Ausnahme: `.drawer-backdrop` rgba(29, 29, 27, .45), also Ink mit Transparenz als Abdunklung, keine Fläche. Kein Verlauf in der UI (background-image ohne gradient auf allen Seiten). Pastell und Verläufe gibt es nur noch in Fotos.
- Kontrast: Kein Text unter WCAG AA auf allen geprüften Seiten. Einzige Treffer sind die dekorativen Pluszeichen in #E08FBC auf Weiß (2,38:1, `.home-set__plus`, `.cart-set__plus`), die so auf CI S. 10 stehen. Kein Text.
- Horizontales Scrollen: 0 px bei 1440 und 390 auf allen Seiten.
- Geladene Schriften: Ostrich Sans 900 und 'Soap Text' (Barlow Condensed 400 und 600). Trade Gothic ist nicht geladen (bekannt, siehe Befund 7 unten).
- Laufweite Headlines: Ostrich Sans überall 0,055 em, versal. Subline 0,1 em versal, Body 0,02 em, Micro 0,05 em versal. Entspricht den Tokens in base.css.
- Claim: "TOGETHER IN CARE" und "FOR SKIN, SOUL AND SISTERHOOD." auf allen Seiten korrekt geschrieben, kein Punkt hinter TOGETHER IN CARE. Kein Em-Dash im HTML.

## Neue Abweichungen

### Kritisch

1. **PDP-FAQ-Überschrift steht in der Textschrift statt in Ostrich Sans.** Auf allen Produktseiten steht "Bevor du bestellst" in Barlow Condensed Bold, 95 px, in Satzschreibung (Screenshot lollipop-1440_p2.jpg, coconut-1440_p2.jpg). Ursache: `sections/home-faq.liquid` Z. 3 setzt nur `home-head__title home-head__title--small`, ohne `t-headline`. home.css Z. 19 gibt nur Farbe und Größe, die Schrift kommt dann vom Browser-Standard für h2. Gleicher Fehler in `sections/home-reviews.liquid` Z. 16 (heute unsichtbar, weil keine Bewertungen da sind).
   CI S. 5: "HEADLINE Ostrich Sans", versal.
   Fix: in beiden Dateien `t-headline` an das h2 hängen, wie in home-shop.liquid Z. 11.

### Wichtig

2. **Coconut-Produktseite trägt die Lollipop-Farbe.** Auf /products/coconut stehen der Produktname "COCONUT", "Sorte: COCONUT", der Rahmen der gewählten Größe, die Häkchen im Set, "WAS IN DER MOUSSE STECKT" und beide Kaufbuttons in Plum #751F65 (coconut-1440_p0.jpg, _p1.jpg). Auch auf den anderen PDPs steht die Kachel "COCONUT" in der Sortenwahl in Plum (`.pdp-scents__name`). Startseite, Warenkorb und "Die anderen Sorten" setzen Coconut dagegen in Ink. Ursache: pdp.css Z. 11 `.pdp--grey, ... .pdp-scents__tile--grey { ... --p-head: var(--plum); }`.
   CI S. 9 und S. 10: Coconut = "Cool Gray 1C #EAEDE8" mit "Cool Gray 5C #CAC8C4", jede Sorte mit ihrem eigenen Paar. Cool Gray 5C fällt als Schrift durch, darum ist Ink der vereinbarte Ersatz (so auch home und cart).
   Fix: in pdp.css Z. 11 `--p-head: var(--ink)` für alle `--grey`-Varianten. Die Regel "Plum auf neutralem Grund" gilt dann nur für Seiten ohne Sorte (Startseite, Warenkorb).

3. **Kaufbuttons auf Marshmallow und Coconut in Plum.** "IN DEN WARENKORB" und "SET IN DEN WARENKORB" sind auf /products/marshmallow und /products/coconut Plum, auch mitten im blauen Set-Kasten (marshmallow-1440_p0.jpg). Auf der Startseite und im Warenkorb nutzt der Button die dunkle Sortenfarbe (Navy bei Marshmallow, Ink bei Coconut). Ursache: `.pdp__add` und `.pdp-bundle__add` (pdp.css Z. 126, 166) erben `.button { background: var(--plum) }` aus base.css Z. 75.
   CI S. 9 und S. 10: Marshmallow = 2985 C mit 3025 C #1D3F51. Plum 242 C gehört zu Lollipop.
   Fix: `.pdp__add, .pdp-bundle__add { background: var(--p-ink); }` (Lollipop Plum, Marshmallow Navy, Coconut Ink). Weiß auf Navy 11,2:1, Weiß auf Ink über 16:1.

4. **So-geht's-Fotos zeigen Lollipop auf jeder Sorte.** Auf /products/marshmallow und /products/coconut stehen in der Sortenfläche (Blau bzw. Cool Gray 5C) die drei Fotos photo-howto-1 bis 3 mit rosa Fliesen, rosa Mousse, rosa Schwamm und im ersten Bild dem Lollipop-Tiegel (marshmallow-1440_p1.jpg, coconut-1440_p1.jpg). Gleiches im Story-Block der Coconut-Seite: rosa Swirl neben grauer Fläche (coconut-1440_p2.jpg). Die Fläche stimmt jetzt, das Bild widerspricht ihr.
   CI S. 10: jede Sorte mit Mousse, Schwamm und Ente in ihrer eigenen Farbe.
   Fix: So-geht's-Bilder als Einstellung je Sorte (Sortenwahl wie bei der Fläche). Bis blaue und graue Varianten da sind, auf Marshmallow und Coconut die Bilder ohne Tiegel und ohne Schwamm zeigen oder auf das Video bzw. die Sortenfotos (photo-hand-marshmallow, photo-hand-coconut) ausweichen. Story-Block: Swirl nur auf Lollipop, sonst ci-bubbles bzw. ci-billboard (wie auf Marshmallow).

5. **Über-uns-Block stellt das CI-Porträt neben "Gegründet von Veronika Löwen".** Startseite, Block "ÜBER UNS" (home-1440_p3.jpg): links das Bubblegum-Porträt (ci-portrait-736.webp) und die Gruppe in Badeanzügen (ci-together-1080.webp), rechts "GEGRÜNDET VON VERONIKA LÖWEN". Wer das sieht, hält die Frau im Bild für die Gründerin. Das Porträt ist ein Moodbild aus dem CI, nicht Veronika. Laut ci-images.md ist die Nutzung der Bilder mit Menschen außerdem noch nicht freigegeben ("Nur nach Freigabe"), eingebunden in templates/index.buehne.json Z. 203 und 205.
   CI S. 5, 12: das Porträt ist Stimmungsbild der Markenwelt, keine Person der Marke.
   Fix: Porträt und Gruppe aus dem Über-uns-Block nehmen, dort bis zum echten Founder-Foto ci-bubbles oder ci-billboard-blank zeigen. Porträt höchstens als Markenwelt-Bild ohne Bezug zu einer Person (zum Beispiel beim Claim) und erst nach Freigabe der Bildrechte durch die Kundin.

6. **Zwei verschiedene FAQ-Bauteile (alter Befund 11, weiter offen, jetzt vertauscht).** Startseite: offene Liste (`sections/faq.liquid`), Fragen 34,6 px Barlow Bold, Headline "BEVOR DU BESTELLST" in Ink. PDP: Akkordeon (`sections/home-faq.liquid`), Fragen 21 px, Gewicht 700, Headline Plum in der falschen Schrift (Befund 1). Startseite und PDP zeigen dieselbe Überschrift in zwei Schriften und zwei Farben (home-1440_p3.jpg gegen lollipop-1440_p2.jpg).
   Fix: ein Bauteil für beide Seiten (das Akkordeon spart Platz auf der PDP). Headline mit `t-headline` in Plum, Fragen als Body Bold (`--weight-bold`, nicht 700, `--step-body`). Bei faq.liquid fehlt die Farbe: `.faq__title { color: var(--plum); }` (base.css Z. 241).

7. **Großer Fließtext in Satzschreibung ist keine CI-Rolle.** Die CI kennt Headline (Ostrich, versal), Subline (Trade Gothic, versal, 100/1000), Body (klein, Satzschreibung) und Micro (klein, versal). Der Shop setzt zusätzlich eine "Statement"-Rolle: 34,6 px Barlow in Satzschreibung mit 0,01 em Laufweite. Fundstellen: `.faq__q` (base.css Z. 244), `.hero-stage__from` "ab 6,90 €", `.signup__text` "Wir schreiben dir ...", `.page__lead` im leeren Warenkorb "Noch nichts drin ..." (pages.css Z. 10).
   CI S. 5: "SUBLINE Trade Gothic Cond." versal gesperrt, "BODY Trade Gothic Cond." klein.
   Fix: Sätze in diesen Größen entweder als `.t-subline` (versal, 0,1 em) oder als `.t-body`. Preise dürfen groß und fett bleiben, aber mit `--track-body` statt 0,01 em.

8. **Buttons je Seite anders gesetzt.** PDP: "IN DEN WARENKORB", "SET IN DEN WARENKORB" versal mit 0,05 em (pdp.css Z. 126, 166). Startseite, Warenkorb, Drawer: "In den Warenkorb", "Zur Kasse", "Hinzufügen", "Duft wählen" in Satzschreibung mit 0 em (base.css Z. 75 setzt keine Laufweite, dadurch 0 statt `--track-body`). Drawer "SCHLIESSEN", "ENTFERNEN" wieder versal.
   CI S. 5 definiert keine Buttons, Vorgabe des Kunden: Bold Condensed für Buttons. Ein Shop braucht eine Regel.
   Fix: in base.css `.button` einmal festlegen, Vorschlag Micro-Rolle in Bold: `text-transform: uppercase; letter-spacing: var(--track-micro);`, dann die Sonderregeln in pdp.css Z. 126 und 166 löschen.

### Klein

9. **Schutzzone Wortmarke + Claim im Footer links zu knapp.** Der Lock-up ist jetzt die freigegebene SVG (gut, alter Befund 8 erledigt). Er sitzt aber 32 px vom linken Rand (390: 16 px), die Wortmarke selbst ist rund 75 px hoch (Lock-up 432 x 120 px). Oben stimmen 80 px.
   CI S. 4: "WORTMARKE + CLAIM ... Schutzzone X" auf allen Seiten.
   Fix: `.footer__brand` (cart.css Z. 204) mit `padding-left: calc(var(--lockup-w) * .17)` oder den Lock-up mit Abstand X einrücken, mobil die Breite so wählen, dass links und rechts X frei bleibt.

10. **Ente mal mit, mal ohne Aufdruck (alter Befund 13, halb offen).** Hero, Feelgood-Set der Startseite und Bühne zeigen die CI-Ente mit "SOAP SISTER" (cut-duck-pink-logo). Die Produktfotos (Ente-Rosa-Galerie, Set-Bilder auf jeder PDP, Upsell im Drawer und Warenkorb, Feelgood-Foto auf PDP-Galerie Bild 4) zeigen die Ente ohne Aufdruck.
    CI S. 10 und S. 13 sowie Colour-Codes Enten: "Colour: Logo" je Ente, Aufdruck in 242 C, 3025 C bzw. Cool Gray 5C.
    Fix: Kundin fragen, ob die echte Ente bedruckt ist. Danach eine Variante überall.

11. **Legal- und Textseiten mit alter Headline-Laufweite.** pages.css Z. 8 `.page__title { ... line-height: .9; letter-spacing: -.01em; }` und Z. 9 `.page__subtitle` ohne Laufweite. Der Warenkorb überschreibt das (0,055 em gemessen), Impressum, Datenschutz, AGB usw. nicht (in der Vorschau nicht aufrufbar, Befund aus dem Quelltext).
    CI S. 5: Headline offen gesperrt.
    Fix: `letter-spacing: var(--track-display); line-height: var(--lh-display);` in pages.css Z. 8 und 9, `font-weight: var(--weight-display)` statt 900 (pages.css Z. 8, 9, 30 und alle `font-weight: 600` in pages.css auf `var(--weight-bold)`).

12. **Leerer Warenkorb in zwei Schriften.** Drawer: "NOCH NICHTS DRIN. SUCH DIR EINE SORTE AUS." in Ostrich Sans versal (`.cart-empty__text`). Warenkorbseite: derselbe Satz in Barlow 34,6 px Satzschreibung (`.page__lead`). Eine Rolle wählen, Vorschlag Subline.

13. **Coconut-Karte in zwei Flächen.** Startseite: Coconut-Karte in #EAEDE8 auf Weiß. Warenkorb leer: Coconut-Karte in #CAC8C4. Beides CI-Farben, aber nicht dieselbe Regel. Vorschlag: Karte immer #CAC8C4 (Cool Gray 5C), weil #EAEDE8 auch Seitengrund ist.

14. **Gesamtpreis im Set einmal versal, einmal nicht.** Startseite: "ZUSAMMEN 26,70 €" versal gesperrt. PDP: "Zusammen 26,70 €" in Satzschreibung. Eine Schreibweise.

## Die 14 Befunde aus Runde 1

| Nr. | Befund | Stand | Nachweis |
|---|---|---|---|
| 1 | Zwei Farbsysteme, Pastell und Verläufe auf der Startseite | erledigt | audit.json: keine Nicht-CI-Farbe, kein UI-Verlauf auf allen Seiten |
| 2 | Headline-Farbe wechselt je Seite | fast erledigt | Plum auf Startseite, PDP, Warenkorb, Drawer. Offen: "BEVOR DU BESTELLST" auf der Startseite in Ink (`.faq__title`, neu Befund 6) |
| 3 | Sortenfarben auf Startseiten-Karten falsch | erledigt auf der Startseite (Coconut Ink, Marshmallow Navy). Neu falsch auf der PDP, siehe Befund 2 |
| 4 | Blaue So-geht's-Sektion auf rosa PDP | erledigt (Fläche folgt der Sorte). Neu: die Fotos darin folgen nicht, Befund 4 |
| 5 | Freisteller mit Saum | erledigt laut ci-images.md (Alpha aus Designer-Maske, ci-cut-*, cut-duck-*-logo im Einsatz). In dieser Runde nicht im 300-%-Zoom nachgeprüft |
| 6 | Gelbe Objekte im Hero | erledigt (hero-stage-*-v2, rosa CI-Ente, weißer Schwamm, Kugel in 2985 C). Bleibt im Foto: elfenbeinfarbenes Podest unter Coconut, kein UI-Thema |
| 7 | Trade Gothic nicht geladen | offen, bewusst. Barlow Condensed 400/600 als dokumentierter Ersatz (typography.md). Anfrage an Harold Lazaro: WOFF2 für Condensed Regular (No. 18) und Bold Condensed (No. 20) samt Web-Lizenznachweis, danach eine Zeile in theme.liquid |
| 8 | Footer baut eigene Claim-Kombination | erledigt (Lock-up-SVG, ohne Punkt). Rest: Schutzzone links, Befund 9 |
| 9 | Pillenform nur im Hero | erledigt (Hero-Chips eckig, hero.css Z. 33 `border-radius: 0`) |
| 10 | Ostrich zu eng | erledigt in base, hero, home, pdp, cart (0,055 em gemessen). Rest in pages.css, Befund 11 |
| 11 | FAQ zweimal anders | offen, Befund 6 |
| 12 | Coconut-Swatch kaum sichtbar | erledigt (Startseite #CAC8C4, Hero #EAEDE8 mit Rand #CAC8C4) |
| 13 | Ente ohne Logo | halb offen, Befund 10 |
| 14 | Bildwelt "Die Welt" fehlt | aufgegriffen (Billboard S. 6, Kugeln S. 1/13, Porträt S. 5/12, Gruppe S. 12). Neues Risiko: Bildrechte nicht freigegeben und Porträt neben dem Gründerinnen-Satz, Befund 5 |

## Was jetzt passt

- Palette und Paarung auf der Startseite, im Warenkorb und im Drawer: Lollipop Pink mit Plum, Marshmallow Sky mit Navy, Coconut Grau mit Ink. Kleiner Text auf Pink und Sky steht in Ink bzw. Navy, nie in Weiß.
- PDP-Flächen folgen der Sorte (Set-Kasten, So geht's, Story), Lollipop und Ente Rosa durchgehend Pink/Plum, Marshmallow durchgehend Sky/Navy bis auf die Buttons.
- Header: Wortmarke 132 x 29 px, links 32 px (mobil 16 px), oben und unten rund 19 px. Schutzzone 1/2 X (S. 4) eingehalten.
- Hero: "TOGETHER IN CARE" als Micro über der Headline, "FOR SKIN, SOUL AND SISTERHOOD." als Subline, Headline Ostrich versal gesperrt. Das entspricht dem Satzspiegel auf S. 5.
- Story-Block der PDP setzt "TOGETHER IN CARE" als Headline und den zweiten Claim als Subline wie S. 5.
- Keine erfundenen Belege gesehen. Sterne erscheinen nur bei echten Bewertungs-Metafeldern (main-product.liquid Z. 133), der Bewertungsblock der Startseite bleibt leer.

## Bitte an andere

- pdp: Befunde 2, 3, 4 (Bildwahl je Sorte), 8 (Sonderregeln löschen), 14.
- home und FAQ-Bauteil (wem home-faq.liquid, faq.liquid und home-reviews.liquid gehören): Befunde 1, 5, 6, 7, 13.
- Layout und base.css: Befunde 7 (`.faq__q`, `.hero-stage__from`, `.signup__text`), 8 (`.button`).
- cart und footer (cart.css, pages.css): Befunde 9, 11, 12.
- Fotos und Videos: Befund 4 (So-geht's-Bilder in Blau und Grau, Storyboard vorher freigeben lassen), Befund 10.
- Kundin bzw. Harold Lazaro fragen: Trade-Gothic-WOFF2 und Web-Lizenz (alt 7), Ente bedruckt ja oder nein (Befund 10), Bildrechte der CI-Moodbilder mit Menschen (Befund 5), Founder-Foto von Veronika.
- Hinweis: Das Entenblatt nennt die graue Sorte "POPCORN FLAVOUR", die CI S. 8 bis 10 "COCONUT". facts.md entscheidet für Coconut, die Rückfrage an Harold steht noch aus.
