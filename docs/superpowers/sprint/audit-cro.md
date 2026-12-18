# CRO- und UX-Audit Funnel SOAP SISTER

Stand: 02.11.2026. Lokale Vorschau http://localhost:4173, geprüft bei 1440 px (Desktop) und 390 px (Mobil, mobile:true), zusätzlich 320 px auf horizontales Scrollen.
Strecke: Startseite `/?seite=buehne` > PDP `/products/lollipop` und `/products/schwamm-rosa` > Cart Drawer > `/cart`.
Screenshots: `/private/tmp/claude-501/-Users-manue-Documents-soapsisters/84d4c1cf-dbb3-4fce-b7f3-f2007a28ffe5/scratchpad/sprint/audit/` (vp-* = Viewport-Serien beim Scrollen, drawer-*, cart-*).
Benchmark: duschbrocken.de (Startseite und Set-PDP, gescrapt am 02.11.2026).

## Kurzurteil

Die Bühne trägt: in 5 Sekunden ist klar, was es ist (Duschmousse statt Duschgel), was es kostet (ab 6,90 €, Grundpreis, Steuerhinweis) und was zu tun ist (Sorte wählen). Danach bricht der rote Faden.

1. **Bildwelt bricht nach dem Hero.** Der Hero zeigt eine weiche, gerenderte Bühne (Pastellverlauf, Schaumpodeste, Seifenblasen, Licht und Schatten). Alles danach sind flache Freisteller-Tiegel auf vollflächigen Farbblöcken, ohne Schatten und ohne Bühne. Auf der PDP steht derselbe flache Freisteller groß auf einem rosa Quadrat. Das wirkt wie zwei verschiedene Shops. Hier sitzt der größte Hebel, und er hängt an den Media-Agenten.
2. **Die PDP ist ein Kaufformular ohne Verkaufsargument.** Ein Bild, keine Beschreibung, kein "Was ist das, wie fühlt es sich an, wie lange hält ein Tiegel", die Inhaltsstoffe fehlen (Metafeld leer), links unter dem Bild klafft ab ca. 900 px eine leere Spalte.
3. **Der Warenkorb ist inkonsistent und hat einen echten Fehler.** Der Drawer empfiehlt zu einer Lollipop "Netzschwamm Rosa" und "Netzschwamm Weiß" statt Schwamm und Ente in Rosa (Farb-Matching greift nicht für die Mousse). Drawer und `/cart` sehen verschieden aus und verhalten sich verschieden.
4. **Das Feelgood-Set ist kein Angebot.** "Set in den Warenkorb 26,70 €" ist nur die Summe der Einzelteile, ohne eigenes Bild, ohne Grundpreis-Angabe für den Mousse-Anteil und auf der PDP nur als Zubehörliste vorhanden.

Ein Cold Visitor versteht das Produkt. Ein Ready Buyer kommt durch, hat aber auf PDP und Cart zu wenig Gründe, mehr in den Korb zu legen oder sicher zu bleiben.

Geprüft und in Ordnung: kein horizontales Scrollen bei 320 px auf allen vier Seiten, Sticky-ATC auf Mobil-PDP vorhanden, PAngV-Grundpreise bei allen Mousse-Preisen, Steuerhinweis mit Versandlink überall, Widerrufslinks im Footer und im Cart.

---

## 1. Hero (sections/hero-stage.liquid, assets/hero.css)

Der Kunde mag ihn. Nur Feinschliff, keine neue Richtung.

| Prio | Problem | Änderung |
|---|---|---|
| P1 | Mobil (390): Text und CTA stehen oben, die Bühne beginnt erst bei ca. 560 px und wird vom Fold abgeschnitten. Der erste Eindruck auf dem Handy ist eine Textwand auf Rosa, nicht das Produkt. | Mobil die Bühne zuerst oder seitlich anschneiden: Headline kurz über dem Bild, Bild 45 bis 50 % Viewport, Lead und CTA darunter, CTA bleibt im ersten Screen (bei 844 px Höhe prüfen). Alternativ Lead mobil auf einen Satz kürzen. |
| P1 | Der Lead nennt drei Sortennamen, sagt aber nicht, wonach sie duften. Für Cold Traffic sind "Lollipop, Coconut, Marshmallow" Fantasienamen. | Unter dem Lead drei kleine Duft-Chips in den Sortenfarben (Rosa: Orange und Granatapfel, Weiß: Kokos, Blau: Duft laut Metafeld), jeder Chip verlinkt direkt auf die PDP. Das ist auch der schnellste Weg für Ready Buyer. |
| P2 | "Sorte wählen" springt zu `#shop`, der zweite Link zu "So geht's". Gut. Aber nach dem Sprung landet man auf "Wähl deine Sorte" mit drei Karten, die visuell nichts mit der Bühne zu tun haben (siehe Home P0). | Kein Hero-Umbau, sondern Übergang: die Karten im Shop-Bereich bekommen dieselbe Bühnen-Bildsprache (Media). |
| P2 | Lieferzeit und "10 % mit Newsletter" stehen nur in der schwarzen Announcement-Leiste, die optisch nicht zum Pastell-Hero passt. | Announcement-Leiste in Plum (`--plum`) oder hellem Pastell statt Schwarz; Text bleibt. Newsletter-Versprechen nur zeigen, solange der Code im Shop existiert (Setting). |
| P3 | Die Bühne hat keine Mikrobewegung. | Optional: sehr langsame Seifenblasen-Drift per CSS, nur ohne `prefers-reduced-motion`. Kein Muss bis 11 Uhr. |

## 2. Startseite (templates/index.buehne.json und Sections)

Reihenfolge heute: Hero > USP-Leiste > Wähl deine Sorte > Was ist Duschmousse > Feelgood-Set > Was drin ist > Brand > FAQ > Newsletter.

| Prio | Problem | Änderung |
|---|---|---|
| P0 | Bildbruch nach dem Hero: Sortenkarten und Feelgood-Panels nutzen flache Freisteller (`jar-cut-*.webp`) auf vollflächigem Farbblock, teils angeschnitten, ohne Schatten und Licht. Daneben die gerenderte Soft-Serve-Mousse, die aussieht wie Eis. | Einheitliche Bildsprache aus dem Hero übernehmen: pro Sorte ein Tiegel auf Schaum-Podest im Pastellverlauf der Sortenfarbe, weicher Schatten, ein bis zwei Seifenblasen. Farbblöcke heller (Pastell statt gesättigtes `#e18fc0` / `#22b4e8`), damit Tiegel-Label lesbar bleibt. Gilt für product-shop, feelgood, PDP. Auftrag an Media. |
| P0 | Shop-Karten: Größen-Auswahl als zwei volle Zeilen plus Button macht drei gleich laute Elemente. Der aktive Zustand (weißer Rahmen) ist auf Rosa schwer zu erkennen, auf Mobil ist jede Karte fast ein Bildschirm hoch. | Größen als Segment-Control in einer Zeile ("250 g 15,90 €" / "75 g 6,90 €"), aktiver Zustand gefüllt in Plum; Grundpreis darunter in einer Zeile. Karte mit Duft-Zeile ("Duftet nach ...") direkt unter dem Namen, Name und Bild verlinken auf die PDP ("Mehr zu Lollipop"). Mobil: Karten als horizontaler Snap-Slider mit sichtbarem Anschnitt der nächsten Karte oder kompakte Karte mit Bild links. |
| P0 | Es fehlt jedes Argument, warum Mousse statt Duschgel. "Was ist Duschmousse?" erklärt nur die Anwendung. Duschbrocken baut nach dem Hero sofort einen Nutzen-Block. | Unter "Was ist Duschmousse?" drei kurze, belegbare Punkte, die nur Fakten nennen, die wir haben: Textur (luftig aus dem Tiegel, wird mit dem Schwamm zu Schaum), Duft (drei Sorten, Namen und Duftnoten), Herkunft (abgefüllt in Franken, gegründet in München). Keine Haut- oder Pflegeversprechen. |
| P1 | Die USP-Leiste (grau, vier Textzeilen) wirkt wie ein Platzhalter und wiederholt "Lieferzeit" aus der Announcement-Leiste. Mobil stapelt sie sich zu vier Zeilen. | Leiste auf drei Punkte mit kleinen Icons (Tiegel, Ort, Paket) reduzieren, eine Zeile, mobil als Laufband oder 3er-Raster. Lieferzeit nur an einer Stelle oben. |
| P1 | Reihenfolge: Das Feelgood-Set (höchster Warenkorbwert) kommt erst nach dem Erklärblock, die Inhaltsstoffe stehen vor der Brand-Story. Wer kauft, scrollt durch Erklärung zurück. | Neue Reihenfolge: Hero > Sorten (Shop) > Feelgood-Set > Was ist Duschmousse und so geht's > Was drin ist > Über uns > FAQ > Newsletter. Set direkt nach den Sorten als "Mach ein Set draus". |
| P1 | Feelgood-Set: drei vollflächige Panels in Rosa, Grau, Blau hintereinander, jeweils mit vier gleich aussehenden Buttons. Sehr lang, auf Mobil ca. 2,5 Bildschirme. Set-Preis ist nur die Summe der Teile, also kein Anreiz. | Ein Set-Modul mit Sortenumschalter (drei Farb-Tabs), ein Set-Bild (Tiegel, Schwamm, Ente zusammen auf der Bühne), ein Button "Set in den Warenkorb", die Einzelteile als Textlinks darunter. Falls es einen Set-Vorteil gibt, als Setting ("Set-Vorteil, leer = keine Anzeige"); sonst ehrlich "alles in einer Farbe, mit einem Klick". |
| P1 | Set-Button zeigt 26,70 € ohne Grundpreis. Das Set enthält Ware nach Gewicht (Mousse 250 g). | Unter dem Set-Preis eine Zeile "darin Duschmousse 250 g: 63,60 € / kg" über `unit-price`, plus `tax-note`. Mit Recht prüfen lassen, ob bei gemischtem Set der Grundpreis Pflicht ist; die Zeile schadet nicht. |
| P2 | "Was drin ist": INCI als drei Akkordeons, gut. Die zwei Wirkstoff-Namen stehen ohne Bild und wirken leer. | Zwei kleine Visuals (Aloe-Blatt, Mandel) aus der Media-Pipeline, kein Wirkversprechen im Text, nur Name und INCI. |
| P2 | Brand-Block: Bild (Wolke an Werbetafel) und Lippen-Streifen haben keinen Bezug zum Produkt; der Fakt "200 von Hand beklebte Tiegel" ist stark, aber klein. | Gründerinnenfoto (falls vorhanden) oder Hand beim Bekleben des Tiegels; "200 von Hand beklebte Tiegel" als große Zahl setzen. |
| P2 | FAQ: zweispaltig mit sehr großer Headline links und leerem Raum darunter. Fragen sind gut gewählt. | Fragen als Akkordeon (wie INCI), Headline kleiner oder sticky, damit die Sektion kürzer wird. Frage ergänzen: "Wie lange hält ein Tiegel?" erst, wenn der Kunde eine Zahl liefert (Platzhalter). |
| P2 | Kein Social-Proof-Platz. | Slot für Bewertungen bauen, der nichts rendert, bis eine Review-App oder ein Metafeld Inhalt liefert (Platzhalter). Keine Zahlen erfinden. |
| P3 | Newsletter "Hol dir 10 %" ist auf Plum sehr laut und konkurriert mit dem Kauf-CTA. | Lassen, aber nur rendern, wenn ein Setting für den Rabatt gesetzt ist (Rabatt ist ein Geschäftsfakt). |

## 3. PDP (sections/main-product.liquid, assets/pdp.css, templates/product.json)

| Prio | Problem | Änderung |
|---|---|---|
| P0 | Nur ein Bild (flacher Freisteller auf Rosa-Quadrat). Keine Textur, keine Anwendung, keine Größe im Verhältnis, kein Vergleich 75 g und 250 g. Ab ca. 900 px Scrolltiefe ist die linke Spalte leer (Desktop). | Galerie mit 5 bis 6 Motiven: 1 Bühnenbild der Sorte (Hero-Stil), 2 Tiegel offen mit Mousse-Textur, 3 Mousse auf dem Netzschwamm / Schaum in der Hand, 4 Größenvergleich 75 g und 250 g, 5 Set-Bild, optional 6 kurzes Loop-Video (Schaum entsteht). Desktop: Galerie sticky in der linken Spalte, damit keine Lücke entsteht. Mobil: Swipe-Galerie mit Punkten oder Zähler. |
| P0 | Keine Produktbeschreibung, keine Inhaltsstoffe (Metafeld `inci` leer, obwohl die INCI auf der Startseite stehen), kein Produktsicherheits-Block (Metafelder leer). Der Käufer muss zurück zur Startseite, um zu erfahren, was drin ist. | Feste Info-Akkordeons unter dem Kaufbereich: "So fühlt sie sich an" (Beschreibung), "So benutzt du sie", "Inhaltsstoffe" (INCI aus Metafeld, Fallback auf die Section-Einstellung der Startseite ist kein guter Weg, Metafeld befüllen), "Versand und Rückgabe" (vorhandene Texte), "Produktsicherheit" (GPSR). Leere Akkordeons rendern nicht. |
| P0 | Die Seite verkauft nicht, sie listet. Kein Satz, warum diese Sorte. | Unter dem Duft eine Zeile Nutzen in Kundensprache, z. B. "Luftige Mousse, die mit dem Netzschwamm zu weichem Schaum wird." plus drei Fakten-Chips: Duftnoten, Größe, "abgefüllt in Franken". Copy-Agent. |
| P1 | "Express-Kasse (Vorschau)" erscheint als grauer, deaktiviert wirkender Kasten unter dem Kaufbutton (Vorschau-Artefakt, auf Shopify kommt der echte Button). Wirkt kaputt. | In der Vorschau ausblenden oder als neutraler Platzhalter in Button-Optik; im Live-Theme nur, wenn das Setting aktiv ist. Ebenso Abstand und Breite an den Kaufbutton angleichen. |
| P1 | Größenwahl: der Vorteil der großen Größe ist nicht sichtbar (63,60 € / kg gegen 92,00 € / kg). | Bei 250 g eine sachliche Zeile "günstiger pro kg" ohne Prozent-Erfindung, berechnet aus den echten Grundpreisen. Bei 75 g "zum Ausprobieren" (steht schon im FAQ). |
| P1 | Feelgood-Set auf der PDP ist nur "Schwamm 4,90 € Hinzufügen, Ente 5,90 € Hinzufügen", Buttons grau (`button--quiet`), auf Mobil umbrechend. Kein "alles auf einmal". | Ein Bundle-Block: Checkboxen für Mousse (gesetzt), Schwamm, Ente, Gesamtpreis live, ein Button "Set in den Warenkorb". Einzel-Hinzufügen bleibt als Sekundär. Farbe der Sorte als Hintergrund in Pastell. |
| P1 | Zubehör-PDP (Schwamm): USP-Leiste "Mit Aloe-Vera-Saft und Mandelöl" und "Drei Düfte, zwei Größen" erscheinen auch beim Schwamm. Das ist für einen Schwamm falsch und kann als irreführende Angabe gelesen werden. Danach folgt der Mousse-Erklärblock. | Eigenes Template `product.zubehoer.json` ohne Mousse-USPs, oder USP-Leiste nur rendern, wenn `is_mousse`. Auf der Zubehör-PDP stattdessen "Passt zu" mit der Mousse in derselben Farbe (Cross-Sell zurück zum Hauptprodukt). |
| P1 | Zubehör-PDP hat keine Beschreibung und keinen Hinweis, wofür der Schwamm da ist. | Ein Satz aus vorhandenem Wissen: "Mit dem nassen Netzschwamm schäumst du die Mousse auf." und Verweis auf die passende Sorte. |
| P2 | Sticky-ATC (mobil) "In den Warenkorb ·15,90 €" hat schiefen Punkt-Abstand und zeigt die Größe nicht. | Text "250 g in den Warenkorb, 15,90 €" oder zweizeilig (Größe klein, Preis), Grundpreis klein dazu. Sticky erst zeigen, wenn der Hauptbutton aus dem Viewport ist (prüfen). Auf Desktop ebenfalls als schmale Leiste einblenden. |
| P2 | "Auch als: Coconut, Marshmallow" ist gut, aber nur Text-Chips. | Chips mit kleinem Tiegel-Thumbnail und Duftnote im Tooltip/Untertitel. |
| P2 | Menge als nacktes Zahlenfeld (Tastatur nötig). Im Drawer gibt es +/-. | Gleicher +/- Stepper wie im Drawer, 44 px hoch. |
| P2 | Kein Social-Proof-Slot. | Slot unter dem Kaufbereich, rendert nichts ohne Daten (Platzhalter). |
| P3 | Nach "Was ist Duschmousse" folgt nur ein kurzes FAQ, dann Footer. Kein Weiterführen. | Am Ende "Die anderen Sorten" als kleine Kartenreihe (gleiche Karte wie Startseite). |

## 4. Cart Drawer und /cart (sections/cart-drawer.liquid, sections/main-cart.liquid, assets/theme.js, assets/cart.css)

| Prio | Problem | Änderung |
|---|---|---|
| P0 | **Fehler:** Upsell im Drawer zeigt zu einer Lollipop "Netzschwamm Rosa" und "Netzschwamm Weiß". Ursache: `colourByVariant` in `assets/theme.js` (Zeile 62 f.) kennt nur die Varianten der Upsell-Produkte; für die Mousse im Korb gibt es keine Farbe, `cart.js` liefert keine, also ist `colours` leer und es werden einfach die ersten zwei Zubehörteile gezeigt. `/cart` macht es richtig (Rosa Schwamm und Rosa Ente). | Im Drawer eine Farbkarte aller verkaufbaren Varianten ausgeben (z. B. `<script type="application/json" data-colour-map>` mit Variante > Farbe aus `collections.duschmousse` und `collections.zubehoer`), `colourByVariant` daraus füllen. Test: Lollipop im Korb > nur rosa Teile sichtbar. |
| P0 | Drawer: zwischen Upsell und Fußbereich bleibt auf Desktop und Mobil ein halber Bildschirm leer. Der Drawer wirkt unfertig. | Fußbereich direkt unter den Inhalt, oder den Leerraum mit dem Set-Hinweis füllen ("Mach ein Feelgood-Set draus: Ente fehlt noch"). Optional Versand-/Rückgabe-Zeile über "Zur Kasse". |
| P1 | Drawer und /cart sind zwei Designs: Drawer mit +/- Stepper und lila Upsell-Buttons, /cart mit nacktem Zahlenfeld, grauen Upsell-Buttons, Titel "Passt dazu" statt "Passt zu deiner Lollipop". | Ein gemeinsames Line-Item- und Upsell-Muster: Stepper, gleiche Button-Stufe (sekundär, Umriss in Plum), gleiche Überschrift-Logik. |
| P1 | /cart Desktop: eine Zeile über volle Breite, Summe rechts darunter, links großer Leerraum, Upsell unter der Summe. Zur Kasse ist nicht der stärkste Punkt der Seite. | Klassisches 2-Spalten-Layout: links Positionen und darunter Upsell, rechts sticky Summenkasten mit "Zur Kasse" volle Breite. Mobil: Summenleiste mit "Zur Kasse" sticky unten. |
| P1 | Nach "In den Warenkorb" bleibt der Kaufbutton kurz deaktiviert (`aria-busy`), die Bestätigung im Drawer ist nur "Ist drin: ...". Kein visueller Bezug zur Sorte. | Bestätigungszeile mit Haken-Icon und Sortenfarbe als Akzent; Fokus auf Drawer-Titel bleibt (ist schon so). |
| P1 | Gratisversand-Fortschritt ist gebaut (`free_shipping_threshold`), aber ohne Wert, also unsichtbar. Duschbrocken nutzt ihn prominent im Drawer. | Setting beibehalten, Wert nicht erfinden; als Platzhalter an den Kunden: "Ab welchem Betrag ist Versand gratis?" Wenn gesetzt: Fortschrittsbalken in Plum oben im Drawer. |
| P2 | "Entfernen" auf /cart ist 23 px hoch, Upsell-Namen als Links 27 px. Unter der 44-px-Grenze. | Padding vergrößern oder Entfernen als Icon-Button 44 x 44 mit Label. |
| P2 | Kein Rabattcode-Hinweis. Wer den 10-%-Code aus dem Newsletter hat, sucht ein Feld. | Zeile "Rabattcode gibst du im nächsten Schritt ein." über "Zur Kasse" (Shopify-Checkout hat das Feld). |
| P2 | Leerer Warenkorb: nur Text "Noch nichts drin. Such dir eine Sorte aus." | Drei Sorten-Chips mit Link zur PDP im leeren Zustand. |
| P3 | Zahlarten nicht sichtbar. | Zahlarten-Icons nur über Shopify (`shop.enabled_payment_types`), nicht hart codieren. |

## 5. Media (Freisteller, Produktfotos, Produktvideos)

Das ist der größte Hebel, weil der Kunde den Hero mag und alles andere optisch davon abfällt.

| Prio | Problem | Änderung |
|---|---|---|
| P0 | Hero ist eine gerenderte Bühne, alle anderen Produktbilder sind flache Freisteller mit harten Kanten (Tiegel-Label teils angeschnitten, z. B. Lollipop-Karte, "SOAPSISTER" rechts abgeschnitten), ohne Schatten. | Freisteller neu und sauber: alle neun Produkte (3 Tiegel, 3 Schwämme, 3 Enten) als transparente WebP, gleiche Perspektive, gleiche Lichtrichtung wie im Hero (Licht von links oben), weicher Kontaktschatten als eigene Ebene, Label vollständig und lesbar, 1200 und 600 px. |
| P0 | PDP hat genau ein Bild pro Produkt. | Pro Sorte ein Shot-Set im Hero-Stil: (1) Bühne Einzeltiegel in Sortenfarbe, (2) Tiegel offen mit Textur von oben, (3) Mousse auf nassem Netzschwamm, (4) Schaum in der Hand / auf Haut ohne Gesicht, (5) Größenvergleich 75 g und 250 g, (6) Set Tiegel, Schwamm, Ente. Formate 1:1 (PDP) und 4:5 (mobil, Social). |
| P0 | Kein Video, obwohl das Produkt über Textur verkauft wird (Mousse wird zu Schaum). | Ein 6 bis 8 Sekunden Loop pro Sorte, stumm, ohne Text: Fingerspitze nimmt Mousse, Schwamm schäumt auf. Als MP4/WebM mit Poster, `muted playsinline loop`, Start nur ohne `prefers-reduced-motion`. Einsatz: PDP-Galerie Position 2 und Startseite im Block "Was ist Duschmousse". |
| P1 | Soft-Serve-Render der Mousse im "Was ist Duschmousse"-Block sieht aus wie Speiseeis. Zusammen mit Namen wie Lollipop und Marshmallow verstärkt das die Verwechslung mit Essbarem (die FAQ muss sie schon ausräumen). | Ersetzen durch echten Tiegel offen mit Mousse und Schwamm daneben, oder Schaum in der Hand. Kein Bild, das wie Lebensmittel wirkt. |
| P1 | Feelgood-Set hat kein eigenes Bild, sondern drei Einzel-Freisteller nebeneinander. | Ein Set-Motiv pro Farbe auf der Bühne (Tiegel auf Podest, Schwamm angelehnt, Ente davor), Hero-Licht. |
| P2 | Sortenkarten-Hintergründe sind gesättigte Vollfarben, der Hero ist Pastellverlauf. | Hintergrund-Plates in Pastell pro Sorte (Rosa, Hellgrau/Creme, Hellblau) als Verlauf, gleiche Seifenblasen-Deko sparsam. |
| P2 | Brand-Bilder (Wolke, Lippen) ohne Produktbezug. | Behind-the-scenes: Hände bekleben Tiegel, Ladies Wiesn Stand (falls vorhanden). Nur echte Fotos des Kunden. |

Vor jeder Bildgenerierung: Storyboard zur Freigabe vorlegen (Org-Regel).

---

## Platzhalter (Geschäftsfakten, nicht erfinden)

- Gratisversand-Schwelle (Drawer-Setting `free_shipping_threshold`, leer).
- Set-Vorteil oder Set-Preis, falls es einen gibt (sonst Summe der Teile).
- Newsletter-Rabatt 10 %: existiert der Code wirklich? Sichtbarkeit an ein Setting koppeln.
- Bewertungen / Social Proof: Slot ohne Inhalt, bis eine App oder ein Metafeld Daten liefert.
- Reichweite eines Tiegels (Anzahl Duschen) für FAQ und PDP: nur mit Zahl vom Kunden.
- Produktbeschreibungen, INCI-Metafeld und Hersteller/Warnhinweis (GPSR) pro Produkt in Shopify befüllen.
- Duftnote Marshmallow: Fixture sagt "Buttermilch", bitte mit dem Kunden bestätigen.
- Zahlarten: nur aus Shopify ausgeben.

## Bitten an andere Agenten

- **Cart:** Farbkarten-Fix in `assets/theme.js` und `sections/cart-drawer.liquid` (P0), Drawer-Leerraum, ein gemeinsames Muster für Drawer und /cart.
- **PDP:** Galerie sticky, Info-Akkordeons, Bundle-Block, Zubehör-Template ohne Mousse-USPs, Express-Kasse-Artefakt.
- **Home:** Reihenfolge, Set-Modul mit Farb-Tabs, kompakte Sortenkarten, Nutzen-Block.
- **Hero:** Mobil-Reihenfolge Bild/Text, Duft-Chips, Announcement-Leiste in Markenfarbe.
- **Media (3 Agenten):** Freisteller neu, Shot-Set pro Sorte, Loop-Videos, Set-Motive; Storyboard zuerst.
- **CI-Check:** Pastell-Plates statt Vollfarbe gegen das Moodboard prüfen, Announcement-Farbe.
- **QA:** Test für Drawer-Upsell-Farbe (Lollipop im Korb > nur Teile mit `colour: pink`).
