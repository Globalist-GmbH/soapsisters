# Benchmark: Duschbrocken und zwei Vergleichsshops

Stand: 02.11.2026. Erhoben mit Firecrawl (Markdown und Screenshots, Desktop 1440 und mobil). Ziel: übertragbare Muster für den SOAP SISTER Funnel Startseite, PDP, Warenkorb-Drawer, Checkout. Inspiration, keine Kopie.

Gesichtete Seiten:

- duschbrocken.de: Startseite, PDP `schaumschlagerset` (Set), PDP `duschbrocken-nachschub` (4er-Pack mit Sortenwahl), Kollektion `feste-dusche`, Warenkorb-Drawer (Markup ist auf jeder Seite eingebettet), Querverweise auf `duschbrocken-vorrat` (8 + 2 gratis).
- nativecos.com: PDP `body-wash` (US, Körperpflege DTC, sehr starke Buy Box).
- everdrop.de: Startseite (deutscher DTC, Starter-Set plus Nachfüller, gleiches Funnel-Prinzip).
- wearewild.com: Starter-Pack-PDP lieferte 404, nicht ausgewertet.

Screenshots: `/private/tmp/claude-501/-Users-manue-Documents-soapsisters/84d4c1cf-dbb3-4fce-b7f3-f2007a28ffe5/scratchpad/sprint/benchmark/` (db-home-mobile.png, db-home-desktop-full.png, db-pdp-nachschub-mobile.png, db-coll-mobile.png, native-pdp-mobile.png, everdrop-home-mobile.png).

Legende für die Ehrlichkeitsprüfung:

- **OK**: kann SOAP SISTER sofort ehrlich umsetzen.
- **SLOT**: Muster braucht Belege (Bewertungen, Zahlen, Tests, Presse). Nur als leerer Slot bauen, der nichts rendert, bis eine Händler-Einstellung oder ein Metafeld gefüllt ist.
- **NEIN**: nicht übernehmen (rechtlich riskant oder nicht belegbar).

---

## 1. Was Duschbrocken insgesamt richtig macht

1. **Eine Kaufentscheidung, nicht ein Katalog.** Startseite, Kollektion und PDP führen alle auf dieselbe Frage: Welcher Duft, wie viele Stück. Sorten haben Namen und Charakter (Maxi Minz, Toni Zitroni), jede Sorte hat eine eigene Farbe. SOAP SISTER hat das schon angelegt: Lollipop pink, Coconut weiß, Marshmallow blau. Die Farbe muss überall die Sorte codieren (Swatch, Kartenhintergrund, Drawer-Zeile, Schwamm, Ente).
2. **Mengenleiter statt Rabattcode.** 1 Stück, 4er-Pack (Stückpreis sichtbar, "Spare im Set im Vergleich zum Einzelkauf"), Vorrat 8 + 2. Höherer Warenkorb ohne Gutschein. Bei SOAP SISTER gibt es die Leiter 75 g, 250 g und das Feelgood-Set (Mousse + Schwamm + Ente).
3. **Versand ist überall gleich formuliert.** "Versandkostenfrei ab 39€" steht in der Ankündigungsleiste, in der Buy Box und als Fortschrittsbalken im Drawer. Eine Zahl, drei Orte.
4. **Tonalität:** du-Form, Wortwitz ("Schaumköpfe", "Schaumparty"), kurze Sätze. Passt zu SOAP SISTER (verspielt, Bonbonfarben). Aber: Duschbrocken stützt sehr viel auf Beweise, die wir nicht haben (siehe Abschnitt 7).

---

## 2. Hero (Above the fold)

Beobachtet, mobil 390 px (db-home-mobile.png):

- Gelbe Ankündigungsleiste, eine Aussage: "Versandkostenfrei ab 39€" (rotiert mit "Lieferzeit 1-2 Tage" und dem Saison-Launch).
- Header: Burger, Logo mittig, Konto, Warenkorb. Keine Suche im sichtbaren Header.
- Darunter **runde Kategorie-Chips als horizontale Scrollleiste** (NEU: Weihnachten, Handseife, Duschbrocken, Deo). Diese Chips stehen auf Startseite und Kollektion identisch.
- Dann ein Bild-Hero mit runden Ecken (Saisonprodukt, Studio-Stillleben mit Bokeh), darunter H1 "Duschbrocken. Wintereditionen", eine Zeile Text, zwei CTAs ("Wintereditionen entdecken" primär, "Alle Produkte sehen" sekundär).
- Direkt unter dem Hero eine Beweiszeile ("+250.000 Schaumköpfe lieben unsere Duschbrocken") und sofort "Unsere Bestseller" mit drei Karten inkl. Preis.

Native PDP-Hero (native-pdp-mobile.png): Freistellerfoto mit Zutaten (Kokosnuss, Vanilleschote) als Requisite auf hellem Grund, Thumbnails darunter, **sticky Add-to-cart-Leiste unten mit Preis im Button** ("ADD TO CART $11") schon im ersten Viewport.

everdrop: Hero ist reines Angebot (Sale), Zertifikats-Logos im Hero, danach Kategorien, Bestseller, Bewertungen, "In nur 2 Schritten" (Starter-Set, dann Nachfüller).

Muster und Übertragung:

| Muster | Warum es konvertiert | SOAP SISTER, ehrlich | Status |
|---|---|---|---|
| H1 nennt Produkt und Anlass, nicht Slogan | Besucher weiß in 2 Sekunden, was es gibt | Die neue Bühne bleibt. H1 benennt "Duschmousse" klar, Sublinie mit einem konkreten Vorteil aus dem bestehenden USP-Text (Aloe-Vera-Saft, Mandelöl, abgefüllt in Franken) | OK |
| Zwei CTAs: primär zum Kauf, sekundär zum Stöbern | Kaufbereite springen direkt, andere orientieren sich | Primär "Duft wählen" (Anker auf product-shop oder PDP der aktiven Sorte), sekundär "Feelgood-Set ansehen" | OK |
| Sortenwahl im Hero (Duschbrocken nutzt Chips, Native Thumbnails) | Mikro-Zusage im ersten Viewport, Farbe als Einstieg | Die drei Tiegel der Bühne als echte Buttons (Duft wählen ändert Hintergrundfarbe und CTA-Ziel). 44 px Ziel, aria-pressed | OK |
| Preis "ab" im Hero | Preisangst früh nehmen | "ab 6,90 €" nur aus echten Variantenpreisen rechnen, mit Grundpreis (unit-price) und tax-note. Beispielpreise sind Platzhalter | OK |
| Versandschwelle in der Ankündigungsleiste | Erklärt den Warenkorb-Anreiz vorab | Nur wenn Theme-Einstellung `free_shipping_threshold` gefüllt ist; sonst Leiste mit der bestehenden Lieferzeit-Aussage | SLOT |
| Beweiszeile direkt unter dem Hero ("250.000 Schaumköpfe") | Social proof am Entscheidungspunkt | Haben wir nicht. Slot `proof_line` (Text + Quelle), rendert nichts, wenn leer | SLOT |
| Zertifikatslogos im Hero (everdrop) | Vertrauen auf einen Blick | Nur echte, vorliegende Siegel. Slot mit Bildblöcken, standardmäßig leer | SLOT |

---

## 3. Startseite: Reihenfolge und Aufgabe jedes Abschnitts

Duschbrocken (Startseite, von oben):

1. Ankündigungsleiste (Versand, Lieferzeit, Launch)
2. Kategorie-Chips
3. Hero (Saison) mit 2 CTAs
4. Beweiszeile (Kundenzahl)
5. **Bestseller: 3 Produktkarten mit Preis**, also Kaufmöglichkeit noch im zweiten Scroll
6. "Sanft zur Haut. Stark fürs Haar": Problem gegen Lösung (herkömmliches Shampoo vs. Duschbrocken)
7. Drei Bild-Text-Karten im Versatz (Anwendung unter der Dusche, Inhaltsstoffe, Herkunft und vegan)
8. Impact-Zahl (6.000.000+ Plastikverpackungen) mit CTA "Selbst überzeugen"
9. 6 Icon-Vorteile im Raster (Pflege, Haut, vegan, Umwelt, Kundenzahl, regional)
10. Gründergeschichte als Zeitleiste (Idee, Crowdfunding, Höhle der Löwen, Meilensteine)
11. Newsletter ("Neues aus der Schaumstation. Kein Spam!")
12. Footer mit "Rechtlicher Kram", Widerruf-Button "Vertrag widerrufen", WhatsApp

everdrop: Hero, Kategorien, Bestseller, Bewertungen, "In nur 2 Schritten" (Set, dann Nachfüller), Impact, Community (Instagram).

Erkenntnis: Beide zeigen **kaufbare Produkte spätestens im zweiten Bildschirm**, erklären das Produktprinzip in maximal drei Schritten, und Geschichte/Gründer kommt erst weit unten.

Vorschlag für `index.buehne.json` (Abschnittstypen existieren bis auf markierte):

| # | Abschnitt | Aufgabe | Quelle |
|---|---|---|---|
| 1 | announcement | Lieferzeit (vorhanden), Versandschwelle nur aus Einstellung | Duschbrocken |
| 2 | hero-stage | Duft wählen, primärer CTA | bleibt (Kunde zufrieden) |
| 3 | usp-bar | 3 bis 4 belegte Fakten (Aloe-Vera-Saft und Mandelöl, abgefüllt in Franken, drei Düfte, zwei Größen, Lieferzeit) | vorhanden |
| 4 | product-shop | Die drei Düfte als Karten mit Größenwahl und direktem "In den Warenkorb" | Bestseller-Muster, aber ohne Wort "Bestseller" |
| 5 | feelgood | Set-Angebot (Mousse + Schwamm + Ente) mit Farbwahl, klarer Summe | Schaumschläger-Set |
| 6 | how-to | 3 Schritte (Nehmen, Aufschäumen, Abspülen) mit Bild oder kurzem Loop | Duschbrocken, everdrop "2 Schritte" |
| 7 | ingredients | Was drin ist, was nicht drin ist (nur belegte INCI) | Duschbrocken PDP |
| 8 | Duftvergleich (neu, kann als Block in ingredients oder faq) | Tabelle Sorte, Duftrichtung, Farbe | Duschbrocken Kollektion |
| 9 | brand-story | Wer steckt dahinter, Herkunft Franken | Duschbrocken Story, kurz halten |
| 10 | Bewertungen (Slot) | rendert nichts ohne echte Bewertungs-App bzw. Metafeld | SLOT |
| 11 | faq | Einwände (Haut, Haare ja/nein, Haltbarkeit, Menge pro Dusche) nur mit belegten Antworten | vorhanden |
| 12 | signup | Newsletter ohne Rabattversprechen, solange es keinen freigegebenen Code gibt | vorhanden |

---

## 4. PDP (Produktseite)

Beobachtet Duschbrocken (Nachschub, Set):

- **Galerie:** großes Bild mit runden Ecken, Pfeile, Thumbnail-Reihe. Reihenfolge: Freisteller aller Sorten auf Pastellgrund mit Zutaten als Requisite (Zitrone, Kokosnuss, Minze), dann Anwendung unter der Dusche (Haare einschäumen), dann Infografik (Vorteile als Text auf Bild), dann Lifestyle (Camping, Reise), dann ein Bild mit Kundenbewertung.
- **Titel, Sterne mit Anzahl (4382), Streichpreis + Preis, Grundpreis "87,48 € / kg"**, Kurzbeschreibung in einem Satz ("Set aus vier Duschbrocken zum Kennenlernen oder Nachbestellen").
- **3 Illustrations-Bullets direkt unter dem Preis:** Wahlfreiheit ("Sortenrein oder kunterbunt. Du bestimmst!"), Ersparnis ("Spare im Set"), Wirkung ("Mit Deinem Kauf sparst Du 8 Plastikflaschen!").
- "Versandkostenfrei ab 39 €" direkt in der Buy Box.
- **Variantenwahl als Bildkacheln** mit Name und Stückpreis ("4x Maxi Minz, 8,74 € pro Stück"), plus eine hervorgehobene Upgrade-Kachel "NEU Vorratsset 8 + 2 Gratis 69,99 € statt 89,90 €" die auf ein anderes Produkt verlinkt.
- Menge, großer "In den Warenkorb"-Button, darunter Mikrozeile "Für Duschglück ohne Plastik", **Zahlungslogos** (Google Pay, Mastercard, Apple Pay, PayPal, Visa, Klarna).
- **"Andere kaufen dazu auch:"** 3 kleine Cross-Sells mit "+ Hinzufügen" direkt unter dem Button (ohne Seitenwechsel).
- Darunter: Icon-Vorteile, "Warum Du Duschbrocken lieben wirst" (4 Bild-Text-Karten: Reinigung, Reisen, Schaum, Hautgefühl), **Inhaltsstoffe zweispaltig "Was drin ist" (Tabs mit Erklärung je INCI) / "Was NICHT drin ist"**, Herkunft, Testimonials, Über uns mit Zahlen, "Das könnte dir auch gefallen", FAQ (12 Fragen, auch SEO-Fragen), Bewertungen mit Attributen (Duft, Pflege, Schaum) und Filter (Haartyp, Haarlänge).

Native zusätzlich: Duftwahl als Bildkarten mit Badges, Kauf einmalig oder Abo nebeneinander mit Streichpreis, Sticky-Leiste mit Preis im Button, Rückgabegarantie für die erste Bestellung, Inhaltsstoffe als Klartextliste, How-to in zwei Sätzen.

Muster und Übertragung:

| Muster | Warum es konvertiert | SOAP SISTER, ehrlich | Status |
|---|---|---|---|
| Duft als Bildkacheln oder Farbswatches, Farbe = Sorte | Visuelle Wahl ist schneller als Dropdown, Farbcode schafft Wiedererkennung | Drei Duftkacheln (Tiegel-Freisteller, Name, Duftnote aus `scent`), Wechsel lädt die Schwester-PDP oder tauscht per JS. Radio-Gruppe mit Label | OK |
| Größe als Kachel mit Grundpreis je Kachel | Macht den Mengenvorteil sichtbar, ohne Rabatt zu behaupten | "75 g" und "250 g" als Radio-Kacheln, jede zeigt Preis plus unit-price (Preis je 100 g). Wenn 250 g pro 100 g günstiger ist, ergibt sich das von selbst aus PAngV | OK |
| Upgrade-Kachel zum Set in der Variantenwahl | Höherer Bestellwert genau im Entscheidungsmoment | Vierte Kachel "Als Feelgood-Set: mit Schwamm und Ente" verlinkt auf das Set bzw. fügt die drei Artikel hinzu. Summe ehrlich addieren, keinen Streichpreis erfinden | OK |
| Streichpreis | Ankerpreis | Nur wenn `compare_at_price` im Shop gepflegt ist. Achtung PAngV §11 (niedrigster Preis der letzten 30 Tage) | SLOT |
| Sterne + Anzahl unter dem Titel | Social proof | Erst mit echter Bewertungs-App. Slot rendert nichts | SLOT |
| 3 kurze Bullets unter dem Preis | Scannbar, beantwortet "warum dieses" | Nur belegte Fakten: Inhalt (Aloe-Vera-Saft, Mandelöl), Herkunft (Franken), Anwendung (Mousse aus dem Tiegel). Keine Hautwirkung | OK |
| Versand- und Lieferinfo in der Buy Box | Senkt Abbruch, Kosten-Überraschung ist Abbruchgrund Nr. 1 | Bestehende Lieferzeit-Aussage ("1 bis 3 Werktage" aus USP), Versandschwelle nur aus Einstellung, Link "Versand & Zahlung" | OK / SLOT |
| Zahlungslogos unter dem Button | Vertrauen, beantwortet "kann ich mit PayPal zahlen" | Nur Logos der tatsächlich aktiven Zahlarten. In Shopify `shop.enabled_payment_types` mit `payment_type_svg_tag` nutzen, nichts hart codieren | OK |
| Sticky Add-to-cart (Native) | Kaufknopf immer erreichbar auf langer Seite | Erscheint mobil, sobald der Haupt-Button aus dem Viewport ist (IntersectionObserver). Inhalt: Sortenname, gewählte Größe, Preis im Button, Grundpreis klein. Nicht den Footer verdecken, respektiert reduced motion | OK |
| "Andere kaufen dazu auch" mit +Hinzufügen | Zubehör-Attach ohne Seitenwechsel | Titel ehrlich: "Passt dazu" (nicht "andere kaufen", das wäre eine Verhaltensbehauptung ohne Daten). Schwamm und Ente in der Farbe der gewählten Sorte vorauswählen | OK |
| Bild-Text-Karten "Warum du es lieben wirst" | Emotion plus Anwendungssituation | 3 Karten: Textur (Mousse statt Gel), Duft, Ritual mit Schwamm/Ente. Keine Hautversprechen | OK |
| Inhaltsstoffe zweispaltig "Was drin ist / Was nicht drin ist" mit Erklärung je INCI | Transparenz, beantwortet Allergie-Fragen | Ja, aber "nicht drin" nur, was die INCI-Liste tatsächlich ausschließt und Kunde freigibt. Keine Aussagen "frei von X" als Werbung, wenn X in der Kategorie ohnehin unüblich ist (EU 655/2013, Kriterium Redlichkeit) | OK mit Freigabe |
| "Dermatologisch getestet, Bestnote" | Starker Vertrauensanker | Nur mit Testbericht. Slot | SLOT / NEIN ohne Beleg |
| Gesundheits- und Hautwirkung in FAQ ("hilft bei trockener Haut", "juckt nicht") | SEO und Einwandbehandlung | Nicht übernehmen ohne Beleg. FAQ auf Anwendung, Menge, Haltbarkeit nach Öffnen, Duft, Versand beschränken | NEIN |
| Bewertungen mit Attributen (Duft, Pflege, Schaum) | Detaillierter Beweis | Erst mit Bewertungs-App | SLOT |
| Bild mit Kundenzitat in der Galerie | Beweis im Bild | Nicht bauen, solange keine echten, freigegebenen Zitate vorliegen | NEIN |
| Abo "Subscribe & Save" (Native, everdrop) | Wiederkauf | Erst wenn Abo-App und Konditionen stehen. Slot im Buy-Box-Markup vorsehen | SLOT |
| Rückgabegarantie für Erstbestellung (Native) | Risiko-Umkehr | Nur wenn Kunde sie anbietet. Das gesetzliche Widerrufsrecht darf als Link stehen, aber nicht als Besonderheit beworben werden (UWG §5a, Werbung mit Selbstverständlichkeiten) | NEIN als Werbung, Link OK |
| FAQ unten | Letzte Einwände | Vorhanden, mit FAQPage-Schema nur wenn Antworten sichtbar auf der Seite | OK |

---

## 5. Warenkorb (Drawer)

Beobachtet im eingebetteten Drawer-Markup von Duschbrocken (auf jeder Seite):

- Titel "Dein Warenkorb", Schließen-Button.
- **Fortschrittsbalken mit Illustration: "Nur noch 39,00 € für kostenlosen Versand"**, wechselt auf "KOSTENLOS" bei der Versandzeile.
- **Geschenk-Wähler** ("Wähle dein Geschenk", z. B. "Gratis 6x BambooBrush", "Geschenk ändern"): Gratisbeigabe ab Schwelle.
- **Upsell-Leiste "Passt super zu Deiner Auswahl"** mit kleinen Karten und "Hinzufügen", jeweils mit "Steuern inbegriffen."
- Rabattcode-Feld eingeklappt ("Ich habe einen Rabattcode:").
- Zwischensumme, Versandkosten "Wird im Checkout berechnet", Gesamtsumme.
- Button **"Jetzt sicher zur Kasse ➔"**.
- **Leerer Warenkorb ist nicht leer:** "Dein Warenkorb ist leider leer. Entdecke jetzt unsere Produkte", Bild + CTA "Alle Produkte" und "Duschbrocken entdecken".

Muster und Übertragung:

| Muster | Warum es konvertiert | SOAP SISTER, ehrlich | Status |
|---|---|---|---|
| Drawer öffnet nach Add-to-cart statt Seitenwechsel | Hält im Shop, zeigt sofort Erfolg | Bestehender cart-drawer, per /cart/add.js, Fokus in den Drawer, Escape schließt, Fokus zurück | OK |
| Versand-Fortschrittsbalken | Hebt Bestellwert gezielt an die Schwelle | Nur wenn `free_shipping_threshold` gesetzt; sonst nicht rendern. Text "Noch X € bis zum kostenlosen Versand", bei Erreichen "Der Versand ist kostenlos". `role="progressbar"` mit aria-valuenow, Live-Region für Textänderung | SLOT |
| Upsell im Drawer, passend zur Auswahl | Attach-Rate für Zubehör | Logik ohne App möglich: Liegt eine Mousse im Warenkorb, zeige Schwamm und Ente **in deren Farbe**, die noch nicht im Warenkorb sind. Liegt Zubehör drin, zeige die passende Mousse. Max. 2 Karten, je mit Preis, unit-price wo nötig, "Hinzufügen" | OK |
| Set-Hinweis im Drawer | Bündelt zum Feelgood-Set | Wenn Mousse + Schwamm + Ente gleicher Farbe drin sind: Hinweis "Das ist dein Feelgood-Set" (rein beschreibend). Einen Set-Rabatt nur, wenn Kunde ihn festlegt | OK / SLOT für Rabatt |
| Gratis-Geschenk ab Schwelle | Starker Anreiz | Nur mit freigegebener Aktion | SLOT |
| Rabattcode-Feld eingeklappt | Wer einen hat, findet ihn; wer keinen hat, wird nicht zum Suchen geschickt | Shopify-Checkout übernimmt Codes. Im Drawer weglassen oder eingeklappt | OK |
| Versandzeile "wird im Checkout berechnet" | Ehrlich, keine Überraschung | Übernehmen, plus Link auf Versandseite. tax-note unter der Summe | OK |
| Zahlungslogos unter dem Kassenbutton | Letzter Vertrauensanker | Aus `shop.enabled_payment_types` | OK |
| Button "Jetzt sicher zur Kasse" | Handlungsklar | "Zur Kasse" reicht. "Sicher" nur, wenn es nicht als Besonderheit beworben wird (HTTPS ist Standard). Empfehlung "Zur Kasse" | OK |
| Leerer Drawer mit Produkt-CTA | Kein toter Punkt | Drei Duftkacheln klein mit Link, plus "Alle Düfte ansehen" | OK |

---

## 6. Medienstil (Freisteller, Produktfotos, Videos)

Beobachtet:

- **Hauptbild = Freisteller aller Sorten auf flächigem Pastellgrund**, Zutaten als Requisite (Zitronenscheiben, Kokosnuss, Minze, Wassermelone), leicht gekippt angeordnet. Native identisch: Produkt auf Weiß/Hellgrau, Kokosnuss und Vanille daneben.
- **Kollektionskarten:** jede Karte hat einen farbigen Hintergrund passend zur Sorte (rosa Granatapfel, blau Adventskalender), Produkt freigestellt, Warenkorb-Icon rund auf der Karte.
- **Anwendung:** echte Person unter der Dusche, nasse Haare, Schaum sichtbar, Produkt in der Hand. Immer Nahaufnahme von Händen/Haaren, Gesicht optional.
- **Infografik-Bild** in der Galerie (Vorteile als Text im Bild), **Vergleichsbild** (Produkt neben Plastikflaschen).
- **Lifestyle-Kontext:** Reise, Camping, Badregal.
- **Saison-Stillleben** mit Requisite (Holzschlitten, Bokeh-Lichter) für den Hero.
- **Gründer- und Teamfotos** für Story-Abschnitt.
- Durchgehend: runde Ecken (ca. 24 px), warmes Off-White als Seitengrund, viel Luft.

Übertragbare Shotliste für die drei Medien-Agenten (vor jeder Bildgenerierung Storyboard zur Freigabe vorlegen, Agenturregel):

1. **Freisteller (Pflicht je Artikel):** Tiegel offen und geschlossen, Netzschwamm, Ente, jeweils freigestellt mit weichem Bodenschatten, gleiche Perspektive (leicht von oben, ca. 15 Grad), gleiche Lichtrichtung. Formate 1:1 und 4:5. Dateien als WebP und transparentes PNG.
2. **Sorten-Hauptbild:** Tiegel auf Sortenfarbe (pink, weiß/grau, blau aus base.css-Tokens), Duft-Requisite passend zur Duftnote (Lollipop: Orange und Granatapfel; Coconut: Kokos; Marshmallow: Buttermilch, also eher Marshmallows/Milch-Anmutung, ohne Lebensmittel-Verwechslungsgefahr zu fördern).
3. **Textur-Nahaufnahme:** Mousse auf Fingerspitze und im geöffneten Tiegel, zeigt, dass es eine Mousse ist. Das ist der wichtigste Erklärer, den Duschbrocken mit "Schaum" löst.
4. **Anwendung:** Hand mit Mousse, Netzschwamm aufschäumen, Schaum auf Arm/Schulter. Kein Gesicht nötig.
5. **Feelgood-Set:** Mousse + Schwamm + Ente gleicher Farbe als Gruppe, je Farbe ein Bild, plus ein Bild aller drei Sets.
6. **Größenvergleich:** 75 g neben 250 g, Hand als Maßstab. Beantwortet die häufigste Größenfrage ohne Text.
7. **Video (kurz, stumm, Loop 4 bis 8 s):** Deckel auf, Finger nimmt Mousse, Aufschäumen im Schwamm. Für Hero-Stage optional und für die PDP-Galerie als erstes oder zweites Medium. Mit Poster-Bild, `muted playsinline`, bei prefers-reduced-motion nur Poster.
8. **Nicht nachbauen:** Bilder mit Kundenbewertungen, Bilder mit Zertifikaten, Vorher/Nachher Haut.

---

## 7. Was wir bewusst NICHT übernehmen (Belege fehlen)

| Duschbrocken-Element | Warum nicht | Was stattdessen |
|---|---|---|
| "ø 4,68 Sterne aus über 15.000 Bewertungen", Sterne an jeder Karte | Keine Bewertungen vorhanden, UWG | Slot `reviews`, leer |
| "250.000+ Schaumköpfe", "6.000.000+ Plastik gespart", "Über 80% vorverkauft" | Zahlen nicht belegt | Slot `proof_line`, leer |
| "Dermatologisch mit Bestnote getestet (Dermatest)" | Kein Testbericht | Slot `certificates`, leer |
| "Bestseller", "Unsere Bestseller" | Keine Verkaufsdaten | Überschrift "Unsere Düfte" |
| Hautwirkungen ("besonders gut für trockene Haut", "kein Ziehen", "Juckreiz") | EU 655/2013, Heilmittelwerbung-Nähe | Nur Sinneseindrücke und Fakten (Textur, Duft, Inhaltsstoffe) |
| Höhle-der-Löwen, Presse | Nicht vorhanden | Gründerin/Herkunft Franken (wenn freigegeben) |
| Treuepunkte "Schaumtaler" an der Buy Box | Kein Programm | weglassen |
| Countdown-Gutscheine ("Osternest24" bis 23:59) | Kein freigegebener Code, künstliche Verknappung | weglassen |
| "Andere kaufen dazu auch" | Verhaltensbehauptung ohne Daten | "Passt dazu" |

---

## 8. Platzhalter (Theme-Einstellungen, standardmäßig leer)

- `free_shipping_threshold` (Betrag in Cent, leer = kein Balken, keine Leistenaussage)
- `proof_line_text`, `proof_line_source` (leer = nichts)
- `reviews_enabled` bzw. Metafeld `reviews.rating` und `reviews.rating_count` (leer = keine Sterne)
- `certificates` (Bildblöcke, leer = nichts)
- `subscription_enabled` (aus)
- `set_discount_text` (leer = kein Rabatthinweis im Drawer)
- `gift_threshold` und `gift_product` (leer = kein Geschenk-Wähler)
- `compare_at_price` nur aus Shopify-Produktdaten, nie aus dem Theme
- Lieferzeit: bestehender Text "1 bis 3 Werktage" bleibt die einzige Lieferaussage

---

## 9. Kurzliste nach Bereich (für die Bau-Agenten)

Siehe Rückgabe `by_area` an die Orchestrierung; identisch mit den Tabellen oben, auf Bau-Anweisungen verdichtet.
