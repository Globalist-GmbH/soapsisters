# Review Startseite v2 (02.11.2026)

Sechs Prüfer parallel (Conversion, Design, Mobile/QA, Shopify-Technik, Recht/Text, Barrierefreiheit) plus eigene Durchsicht. Nur gelesen, nichts geändert. Rohberichte liegen im Scratchpad unter review-*.

## A. Fehler, die ich ohne Kundeninput sofort beheben kann

| # | Problem | gefunden von |
| --- | --- | --- |
| A1 | Nav-Links "Sorten" und "Anwendung" zeigen auf #sorten/#anwendung, die es nicht gibt | CRO, Shopify, QA, A11y |
| A2 | Keine Navigation unter 700px (Phone, 200 % Zoom), Header scrollt weg | CRO, QA, A11y |
| A3 | Hero-Text und Kauf-Button starten unsichtbar (Reveal-Selektor zielt auf .hero statt .hero-product) | Shopify, QA |
| A4 | Claim zeigt sichtbar "FOR SKIN, [Foto] AND SISTERHOOD.", das Wort "soul" fehlt für Sehende | CRO, Design, A11y |
| A5 | Fokusring in der Angebotsleiste unsichtbar (Plum auf Plum) | A11y, QA |
| A6 | Hero-Foto: Etikett links und rechts abgeschnitten, hochskaliert und weich, grauer Kasten auf grauer Seite | Design, QA |
| A7 | Produktkarten schneiden das Etikett ebenfalls ab | Design |
| A8 | Swirl-Bild "Nehmen" hat Reste der Folienschrift und ausgefranste Kanten; Wolken-Bild doppelt (How-to und Marke) | Design, QA |
| A9 | Tablet 768 bis 900px: Karten einspaltig, Shop über 2.300px hoch | QA |
| A10 | 320px: Claim und Footer-Mail laufen an/über den Rand, Zubehör-Buttons umbrechen, "75 / g" bricht | A11y, QA |
| A11 | Neun gleiche Buttons "In den Warenkorb" ohne Produktname für Screenreader | A11y |
| A12 | Englische Claims ohne lang="en"; Logo und Größenwahl im Kontrastmodus unsichtbar | A11y |
| A13 | Toter JS/CSS-Code aus v1, Reveal blendet im Druck Inhalte aus, Editor (Shopify designMode) zeigt Sections unsichtbar | QA, Shopify |
| A14 | settings_schema ohne theme_info, SEO-Kopf (Titel, Canonical, OG, Description) fest bzw. fehlend | Shopify |

## B. Design: die Seite ist noch nicht Soapsister genug (Design-Score 6,4)

| # | Problem |
| --- | --- |
| B1 | Die ersten drei Screens sind grau, die rosa Markenwelt kommt erst nach der Hälfte. Hero braucht Rosa-Fläche oder Bubbles, Farbfelder über die Seite verteilen |
| B2 | Drei Sections hintereinander mit identischem Kopf (große Überschrift links, kleiner Satz rechts unten, Raster) |
| B3 | Zubehör als sechs weiße Kästen statt als "Feelgood Set" je Sorte wie im CI-Guide |
| B4 | Ende: drei Riesen-Statements hintereinander (Claim, "Together in care.", "HELLO@...") und Footer mit 90 % Bildschirmhöhe |
| B5 | Markenwelt: rechte Hälfte 600px leer; Bubble-Gum-Girl nur als Lippenstreifen |
| B6 | Coconut-Karte in Navy (das ist das Marshmallow-Paar), CI sagt Cool Gray |
| B7 | Inhaltsstoffe als einziges reinweißes Band, Browser-Dreiecke, Highlights wiederholen das USP-Band |
| B8 | FAQ-Überschrift klein und grau, bricht das System |
| B9 | Drei Plum-Flächen im ersten Screen (Angebotsleiste, Button, USP-Band) |

## C. Conversion: was zum Kaufen noch fehlt

| # | Problem |
| --- | --- |
| C1 | Kein Grund zum Wechseln vom Duschgel im Hero, kein Preis-Anker ("ab 6,90 €"), Bild zeigt nur eine Sorte |
| C2 | "In den Warenkorb" schickt weg auf /cart, kein Slide-in-Warenkorb mit Upsell und Gratisversand-Leiste (stand im Shopkonzept) |
| C3 | Schwamm wird nicht beim Kauf der Mousse angeboten, nur weit unten |
| C4 | Keine Zahlungslogos, keine Aussage zu Versandkosten und Retoure |
| C5 | Keine Person und kein Beweis: Gründerin, Ladies-Wiesn-Material fehlen |

## D. Rechtlich und Shop-Launch (Risiko, vor Live-Gang klären)

| # | Problem |
| --- | --- |
| D1 | Grundpreis pro kg fehlt an jeder Mousse-Karte (PAngV), Abmahnrisiko |
| D2 | "inkl. MwSt., zzgl. Versand" mit Link fehlt (oder Kleinunternehmer-Hinweis) |
| D3 | 10-%-Angebot ohne Bedingungen; Newsletter ohne Einwilligungstext, Datenschutz-Link und Double-Opt-in-Text; Erfolgsmeldung verspricht Code, den noch nichts verschickt |
| D4 | Footer: AGB, Versand und Zahlung, Cookie-Einstellungen fehlen |
| D5 | "96 % natürliche Inhaltsstoffe" braucht Beleg (ISO 16128, Accentra), sonst "natürlichen Ursprungs" oder streichen |
| D6 | "Für Gesicht, Körper und Rasur" muss vom Sicherheitsbericht (CPSR) gedeckt sein |
| D7 | Badeente evtl. Spielzeug (CE, Warnhinweise); Lebensmittel-Anmutung (Lollipop, Marshmallow, Mousse) braucht Hinweis "Nicht zum Verzehr" |
| D8 | hello@soapsister.de steht auf dem Etikett, Postfach aber nicht bestätigt; Gründungsjahr und Gründerinnen-Zitat nicht belegt |
| D9 | Theme hat nur die Startseite: Produkt-, Warenkorb-, Kollektions-, Passwort-, 404-, Kundenkonto-Vorlagen fehlen, Kauf endet im Leeren |

## Offene Fragen an die Kundin

Verkaufspreise, g oder ml, Kleinunternehmerin ja/nein, Versandkosten und Gratisversand-Grenze, Retourenprozess, AGB, bestätigte Zahlarten, Bedingungen für die 10 %, ISO-16128-Rechnung und CPSR-Anwendungsbereiche (Accentra), CE-Status der Ente, Kontakt-Mail, Gründungsjahr, Statement und Foto von Veronika, Wiesn-Material, Duftbeschreibungen, Sets und Bundles.
