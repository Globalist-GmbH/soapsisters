# Abschluss-Review Runde 4 (QA und strenge CI)

Stand: 02.11.2026. Das ist die unabhängige Endprüfung nach den Berichten von cart, pdp und home aus Runde 4. Die Kundin sieht diesen Stand morgen früh auf dem Phone. Ich habe keine Theme-Datei geändert. Den geteilten Warenkorb der Vorschau habe ich nach jedem Lauf geleert, er ist jetzt leer.

Geprüft habe ich `/?seite=buehne`, `/products/lollipop`, `/products/coconut`, `/products/marshmallow` und `/products/ente-blau`. Dazu kamen „In den Warenkorb“, der Drawer leer und gefüllt, `/cart` gefüllt und `/cart` leer, jeweils mobil (mobile:true) bei 390 und 320 und am Desktop bei 1440. Die alte Startseite `/` habe ich gegengeprüft.

Belege: `/private/tmp/claude-501/-Users-manue-Documents-soapsisters/84d4c1cf-dbb3-4fce-b7f3-f2007a28ffe5/scratchpad/sprint4/final/`

- Skripte: audit.mjs (alle Seiten und Breiten), probe.mjs (Runde-3-Punkte), funnel.mjs (Kaufweg), sticky.mjs (PDP-Leiste), old.mjs (alte Startseite), segs.mjs und sheets.mjs (Bildstreifen)
- Ergebnisse: audit.json, probe-log.txt, funnel-log.txt

## Tests

`node --test test/*.test.mjs` zeigt **257 von 258 grün, 1 rot**:

- Rot ist `r2 product: sticky buy bar submits the main form, script observes and scrolls media` (preview/test/pages.test.mjs:442).
- Der Test erwartet noch das alte Markup `250 g in den Warenkorb</span>`. Seit Runde 4 steht die Größe in `<span class="t-unit">` (main-product.liquid:328).
- Das Theme verhält sich richtig, nur der Test ist veraltet. Siehe Befund 1.

## Was funktioniert

- **Umlaute in Soap Display (R3 CI kritisch 1): erledigt.** `CSS.getPlatformFontsForNode` meldet für alle Headlines mit Umlaut nur die Schrift „Soap Display“, ohne Ersatzschrift. Das gilt für UNSERE DÜFTE, AUFSCHÄUMEN, ABSPÜLEN und NEUE DÜFTE ZUERST, auf allen Seiten und bei allen drei Breiten. `document.fonts.check('900 40px "Soap Display"', 'ÄÖÜ')` ist überall true. ÜBERSICHT im Warenkorb sieht im Screenshot sauber aus (cart-filled-1440.jpg).
- **PAngV:** Jeder sichtbare Preis hat in seinem Block „inkl. MwSt., zzgl. Versand“, und jede Mousse hat ihren Grundpreis. Das gilt für Hero („ab 6,90 € (92,00 € / kg)“), Karten, Größen-Kacheln, Set auf Bühne und PDP („darin Duschmousse Lollipop 250 g: (63,60 € / kg)“), PDP-Preis, PDP-Leiste, „Die anderen Sorten“, Drawer-Zeilen, Upsells, Drawer-Fuß, `/cart`-Übersicht, mobile `/cart`-Leiste und leeren Warenkorb.
  - Auch die alte Startseite `/` hat am Feelgood-Set jetzt Grundpreis und Steuerhinweis (R3 QA 1 erledigt). Der leere Plum-Block `brand__bubble` ist weg (R3 QA 4).
  - Der Steuerhinweis ist überall Body klein in Satzschreibung, auch im Drawer-Fuß und auf `/cart` (R3 CI 7 erledigt).
- **44-px-Ziele:**
  - Die PDP-Mengen-Buttons messen bei 320 44 x 56 (R3 QA 2 erledigt).
  - Die Namenslinks in „Die anderen Sorten“ sind 85 bis 194 x 44 (R3 QA 10 erledigt).
  - „Versand“ im Steuerhinweis ist 51 x 50 groß (R3 QA 11 erledigt).
  - In Drawer- und Warenkorbzeilen ist kein Ziel unter 44 px.
  - Die einzige Ausnahme steht in Befund 6.
- **Keine Trennung mitten im Wort:** Ich habe jedes Wort ab 4 Buchstaben in jedem sichtbaren Textknoten per Range vermessen. Auf keiner Seite und bei keiner Breite steht ein Wort auf zwei Zeilen. MARSHMALLOW steht auf der Karte bei 320 mit 24 px ganz (R3 QA 3 erledigt).
- **Kein „MARSH-MALLOW“ (R3 CI 3):** `.pdp__name` hat `hyphens: manual`. Bei 1440 läuft MARSHMALLOW in einer Zeile, 498 von 555 px breit. BADEENTE BLAU belegt 515 von 555 px.
- **Kein Überlappen von Titel und Preis (R3 CI 4):** Im Drawer haben die Zeilentitel 26 px. Bei 1440 überlappt nichts, der knappste Abstand ist 19 px (Badeente Blau). Bei 390 und 320 steht der Preis bei den Mousse-Zeilen in einer eigenen Spalte bzw. Zeile. Auf `/cart` überlappt bei keiner Breite etwas.
- **Über-uns-Block (R3 CI 2): erledigt.** Er hat die Micro-Zeile „ÜBER UNS“, die Headline „SOAPSISTER“ in Soap Display und darunter den Claim „FOR SKIN, SOUL AND SISTERHOOD.“ als Subline.
- **Querscrollen:** `scrollWidth` ist gleich der Viewport-Breite auf allen 6 Seiten bei 320, 390 und 1440, auch bei offenem Drawer und auf `/cart` gefüllt. Kein Element in main ragt über den Rand.
- **Farben:** Mit Rahmen nur bei echter Rahmenbreite gemessen, liegen alle Text-, Flächen-, Rahmen-, Outline- und SVG-Farben in der CI-Palette. Es gibt keinen Verlauf in der UI.
- **Sortenpaare:**
  - Kaufbutton Lollipop Plum, Coconut Ink, Marshmallow und Ente Blau Navy.
  - Die FAQ-Headline folgt jetzt über `--faq-head`: Plum, Ink bzw. Navy (R3 QA 14 erledigt).
  - Story-Bild: Marshmallow und Ente Blau zeigen `ci-jar-marshmallow-1400.webp`, Coconut zeigt `ci-jar-coconut-1400.webp`. Damit ist auf der blauen Seite kein rosa Billboard mehr (R3 CI 11 und R3 QA 16 erledigt).
- **Rollen:** Alle Textknoten außerhalb von `.t-unit` passen zu genau einer CI-Rolle. Die kleinste Schriftgröße im Shop ist 14 px.
  - Set-Tabs: versal, 0,05 em, 48 px hoch (R3 CI 6 erledigt).
  - „Neue Düfte zuerst“ ist so groß wie der Hero, nicht mehr doppelt so groß (R3 CI 10 erledigt).
  - Navigation und Footer-Überschriften laufen mit 0,05 em (R3 CI 8 erledigt).
- **Einheiten:** Kein „250 G“, „75 G“ oder „CM“ mehr im gerenderten Text. Das gilt für die Faktenzeile der Bühne, die PDP-Fakten, „GRÖSSE 6 x 6 x 4,5 cm“, die PDP-Leiste, die Drawer- und die Warenkorbzeilen (R3 CI 13 erledigt). Zur uneinheitlichen Schreibweise siehe Befund 4.
- **Fluff-Tipp:** Auf allen PDPs steht „Für den extra Fluff mit dem Schwamm aufschäumen“, wie CI S. 9 (R3 CI 14).
- **Inhalte und Recht:**
  - Kein Gedankenstrich (U+2013, U+2014) im gerenderten Text.
  - Kein „96 %“, kein „10 %“, kein „Rabattcode“, kein „auf jedem Tiegel“, weder auf der Bühne noch auf `/` (R3 QA 5 und 17 erledigt).
- **Kaufweg** (funnel-log.txt):
  - „In den Warenkorb“ öffnet den Drawer, der Fokus liegt auf „Schließen“, die Live-Region nennt den Preis.
  - Die Bestätigung „Ist drin: Badeente Blau“ nennt das zuletzt gelegte Produkt (R3 QA 9 erledigt).
  - Der Set-Hinweis erkennt die Lage richtig: „Für dein Feelgood-Set in Blau fehlt noch der Netzschwamm“.
  - Escape schließt den Drawer, und der Fokus springt zurück auf den Kaufbutton.
  - Auf `/cart` erhöht „+“ die Menge, die Seite lädt neu, und der Fokus steht wieder auf „Eins mehr: Duschmousse Marshmallow“ (R3 QA 12 erledigt). Die mobile Leiste zeigt danach 53,60 €.
  - Leerer `/cart` und leerer Drawer zeigen „NOCH NICHTS DRIN. SUCH DIR EINE SORTE AUS.“, die Sortenkarten nutzen die Packshots (R3 CI 12 erledigt).
  - Auf keiner Seite gab es eine JS-Exception.
- **Videos:** Die Pause-Buttons auf Bühne und Lollipop-PDP sind der Basis-Button (Outline, klein, eckig). Beide heißen „Video anhalten: Nehmen / Aufschäumen / Abspülen“ und haben `aria-pressed` (R3 QA 7 erledigt). Coconut, Marshmallow und Ente Blau rendern kein Video.

## Befunde

### Kritisch

Keine.

### Wichtig

1. **Die Testsuite ist nicht grün (257/258).**
   - Datei: preview/test/pages.test.mjs:442. Die Regex erwartet das alte Sticky-Markup.
   - Folge: Solange der Test rot ist, schützt er die Leiste nicht. Außerdem ist die vereinbarte Abnahmebedingung „Suite grün“ nicht erfüllt.
   - Fix (eine Zeile): `250 g in den Warenkorb<\/span>,&nbsp;` wird `<span class="t-unit">250 g<\/span> in den Warenkorb<\/span>,&nbsp;`. Danach ist die Suite 258/258. Ein Owner für pages.test.mjs muss das übernehmen, weder cart noch pdp noch home durfte die Datei ändern.
2. **Das Euro-Zeichen steht in der PDP-Leiste allein in der dritten Zeile** (pdp).
   - Bei 320 bricht der Leistenbutton auf allen drei Mousse-PDPs in drei Zeilen um: „250 g IN DEN / WARENKORB, 15,90 / €“. Der Button wächst dabei auf 62 px. Nach dem Wechsel auf 75 g passiert dasselbe mit „6,90 / €“.
   - Auf Ente Blau steht das € bei 360 ebenfalls allein.
   - Grund: `{{ current.price | money }}` liefert „15,90 €“ mit normalem Leerzeichen, und `[data-sticky-price]` hat `white-space: normal` (main-product.liquid:328).
   - Das ist die Stelle, die die Kundin auf dem Phone beim Scrollen jeder PDP sieht. Belege: sheet-marshmallow-320-00.jpg und sticky-75g-320.jpg.
   - Fix (pdp.css): `.pdp-sticky [data-sticky-price] { white-space: nowrap; }`. pdp.js ersetzt beim Größenwechsel nur den Text im Span, die Regel greift also weiter. Test in pdp.test.mjs: Die Regel muss in pdp.css stehen. Optional shopweit Preise mit `| money | replace: ' €', '&nbsp;€'` ausgeben.

### Klein

3. **„BADEENTE BLAU“ mit Zeile „BLAU“ darunter** (cart: theme.js:107, main-cart.liquid:201).
   - Bei Zubehör wiederholt die Variantenzeile im Drawer und auf `/cart` die Farbe, die schon im Produktnamen steht (drawer-filled-390.jpg, cart-filled-1440.jpg).
   - Fix: Die Meta-Zeile weglassen, wenn der Variantentitel schon im Produkttitel steht. Den Farbpunkt behalten.
4. **Einheiten zweimal verschieden umgesetzt** (pdp: main-product.liquid:148; home: home-facts.liquid:11).
   - Auf der Bühne steht „JE 250 g ODER 75 g“, jede Einheit einzeln in `.t-unit`. Auf der PDP steht „250 g oder 75 g“, die ganze Phrase in `.t-unit` und damit auch „oder“ klein in einer Versalzeile.
   - typography.md sagt: Nur die Einheit bleibt klein.
   - Fix: Auf der PDP wie auf der Startseite nur „250 g“ und „75 g“ einzeln in `.t-unit` setzen. Damit ist auch die Frage des Home-Agenten entschieden: Das Muster der Startseite ist das richtige.
5. **Headlines mit `hyphens: auto` und `overflow-wrap: anywhere`.**
   - Betroffen: base.css:109 `.section-head__title`, home.css:20 `.home-head__title`, home.css:108 `.home-howto__verb`, pages.css:8 `.page__title`.
   - Heute bricht nichts. Ein längerer Titel aus dem Shopify-Editor oder eine neue Sorte kann aber wieder getrennt werden, wie „MARSH-MALLOW“ in Runde 3.
   - Fix: `overflow-wrap: normal; hyphens: manual;` wie bei `.home-card__title` und `.pdp__name`. Test: keine Headline-Regel mit `hyphens: auto`.
6. **Der Nav-Link „SORTEN“ ist bei 1440 nur 41 px breit** (cart: cart.css:205).
   - Höhe 44 px, Breite 41 px. Alle anderen Nav-Ziele sind breiter.
   - Fix: `min-width: 44px` oder `padding-inline: 4px` auf `.site-header .nav__link`.
7. **typography.md ist an einer Stelle veraltet** (global: typography.md Z. 136).
   - Die Kachel-Ausnahme steht dort als `min(var(--step-headline-s), 7.4vw)`. home.css:208 setzt jetzt `max(24px, min(var(--step-headline-s), 7.4vw))`.
   - Fix: den Satz angleichen. Den Grund dazuschreiben: 24 px ist die Untergrenze für Plum auf Pink.
8. **`.pdp-sticky__name` nutzt feste px-Größen** (pdp, Meldung des PDP-Agenten).
   - Die Größen sind 26 px bzw. 22 px unter 600 px statt `--step-headline-s`. Der Kontrast passt (Plum, Navy oder Ink auf Weiß), es ist eine Token-Abweichung.
   - Fix: `font-size: var(--step-headline-s)`. Falls es in der Leiste zu groß wird, die Kappe als dritte Ausnahme in typography.md aufnehmen.
9. **„ALS FEELGOOD-/SET IN BLAU“** (pdp, Set-Titel bei 320, sheet-marshmallow-320-00.jpg).
   - Die Headline bricht am Bindestrich des Wortes. Das ist keine Trennung mitten im Wort, wirkt bei einer Versal-Headline aber unruhig.
   - Fix (nur wenn gewünscht): ein geschütztes Leerzeichen zwischen „SET“ und „IN“ hilft hier nicht. Möglich wäre eine kleinere Kappe bei 320 wie bei der Startseiten-Kachel. Niedrige Priorität.

## Offen bei Manuel oder der Kundin (keine Theme-Fehler)

- Startseite in Shopify: Soll `index.buehne.json` vor dem Livegang zur `index.json` werden? Die alte Startseite ist inzwischen rechtlich sauber, die Bühne ist aber die gepflegte Fassung.
- Ente mit oder ohne Aufdruck (R3 CI 5). Bühne und Hero zeigen sie bedruckt, PDP, Set-Fotos und Upsells unbedruckt.
- Finale INCI und Etikett (Lücke 4), 250 g oder 250 ml, Hersteller und Rechtsform für die GPSR (Lücke 5), AGB (Lücke 6), Versandkosten (Lücke 7), finale Preise. Die Preise sind Vorschau-Platzhalter, keine Seite nennt sie final.
- `checkout_hint` (Rabatthinweis) erst füllen, wenn es echte Codes gibt und Klaviyo live ist.
- Harold Lazaro: OstrichSans-Heavy mit Umlauten (sonst bleibt Soap Display) und Trade-Gothic-WOFF2 mit Web-Lizenz.
- Organisationsregel Globalist OS: Sollen diese Punkte aus Runde 4 dort festgehalten werden?
  - Einheiten bleiben in Versalzeilen klein, jede Einheit einzeln.
  - Der Steuerhinweis ist überall Body klein.
  - Die Pause-Buttons folgen einem Muster.
  - Die FAQ-Farbe kommt über `--faq-head`.

  Ich habe dort nichts geschrieben.

## Benutzte Screenshots

Alle unter `/private/tmp/claude-501/-Users-manue-Documents-soapsisters/84d4c1cf-dbb3-4fce-b7f3-f2007a28ffe5/scratchpad/sprint4/final/`. Angesehen habe ich:

- /private/tmp/claude-501/-Users-manue-Documents-soapsisters/84d4c1cf-dbb3-4fce-b7f3-f2007a28ffe5/scratchpad/sprint4/final/sheet-buehne-320-00.jpg
- /private/tmp/claude-501/-Users-manue-Documents-soapsisters/84d4c1cf-dbb3-4fce-b7f3-f2007a28ffe5/scratchpad/sprint4/final/sheet-buehne-320-08.jpg
- /private/tmp/claude-501/-Users-manue-Documents-soapsisters/84d4c1cf-dbb3-4fce-b7f3-f2007a28ffe5/scratchpad/sprint4/final/sheet-buehne-1440-04.jpg
- /private/tmp/claude-501/-Users-manue-Documents-soapsisters/84d4c1cf-dbb3-4fce-b7f3-f2007a28ffe5/scratchpad/sprint4/final/sheet-lollipop-390-00.jpg
- /private/tmp/claude-501/-Users-manue-Documents-soapsisters/84d4c1cf-dbb3-4fce-b7f3-f2007a28ffe5/scratchpad/sprint4/final/sheet-marshmallow-320-00.jpg
- /private/tmp/claude-501/-Users-manue-Documents-soapsisters/84d4c1cf-dbb3-4fce-b7f3-f2007a28ffe5/scratchpad/sprint4/final/sheet-marshmallow-320-08.jpg
- /private/tmp/claude-501/-Users-manue-Documents-soapsisters/84d4c1cf-dbb3-4fce-b7f3-f2007a28ffe5/scratchpad/sprint4/final/sheet-marshmallow-1440-00.jpg
- /private/tmp/claude-501/-Users-manue-Documents-soapsisters/84d4c1cf-dbb3-4fce-b7f3-f2007a28ffe5/scratchpad/sprint4/final/shots/drawer-filled-390.jpg
- /private/tmp/claude-501/-Users-manue-Documents-soapsisters/84d4c1cf-dbb3-4fce-b7f3-f2007a28ffe5/scratchpad/sprint4/final/shots/drawer-filled-bottom-320.jpg
- /private/tmp/claude-501/-Users-manue-Documents-soapsisters/84d4c1cf-dbb3-4fce-b7f3-f2007a28ffe5/scratchpad/sprint4/final/shots/drawer-filled-1440.jpg
- /private/tmp/claude-501/-Users-manue-Documents-soapsisters/84d4c1cf-dbb3-4fce-b7f3-f2007a28ffe5/scratchpad/sprint4/final/shots/cart-filled-320-full.jpg
- /private/tmp/claude-501/-Users-manue-Documents-soapsisters/84d4c1cf-dbb3-4fce-b7f3-f2007a28ffe5/scratchpad/sprint4/final/shots/cart-filled-1440.jpg
- /private/tmp/claude-501/-Users-manue-Documents-soapsisters/84d4c1cf-dbb3-4fce-b7f3-f2007a28ffe5/scratchpad/sprint4/final/shots/cart-empty-390.jpg

Diese Aufnahmen liegen ebenfalls dort, ich habe sie aber nicht einzeln angesehen:

- Vollseiten je Seite und Breite: shots/<seite>-<breite>-full.jpg
- Viewport-Abschnitte: shots/<seite>-<breite>-sNN.jpg
- Übersichtsbögen: sheet-<seite>-<breite>-NN.jpg
- Drawer: shots/drawer-one-*.jpg, shots/drawer-empty-*.jpg
- `/cart`: shots/cart-empty-*.jpg, shots/cart-filled-*.jpg
- PDP-Leiste nach dem 75-g-Wechsel: shots/sticky-75g-320.jpg
