# Soapsister Startseite v2 (Shop mit rotem Faden) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Die Startseite so umbauen, dass ein neuer Besucher in fünf Sekunden versteht, was Soapsister verkauft, was es kostet und wie er kauft, und danach einer klaren Geschichte bis zum Kauf folgt.

**Architecture:** Gleiches Liquid-Theme unter `theme/`, gleicher Vorschau-Server unter `preview/`. Die Kunst-Sections aus v1 werden durch Shop-Sections ersetzt oder umgebaut. Produkte kommen im echten Shop aus einer Kollektion (`collections[section.settings.collection]`), in der Vorschau aus Beispielprodukten in `preview/fixtures/products.json`.

**Tech Stack:** Shopify Liquid OS 2.0, CSS, Vanilla JS, liquidjs-Vorschau, `node:test`, taste-skill `inspect.mjs`.

**Spec:** `docs/superpowers/specs/2026-11-02-soapsister-startseite-design.md` (Marke, Lücken) und dieser Plan (Aufbau v2). Feedback von Manuel am 02.11.2026: "kein roter Faden, man checkt nicht, was abgeht".

## Referenzen (Inspiration, nicht kopieren)

| Shop | Was wir übernehmen (als Prinzip) |
| --- | --- |
| touchland.com | Sorten als Farbwelten, Angebotsleiste ganz oben, Sets als eigene Reihe |
| drsquatch.com | Produktraster direkt nach dem Hero, Preis und "In den Warenkorb" auf jeder Karte, Duftfinder ("Find your vibe") |
| soldejaneiro.com | Duft als Kaufgrund, Newsletter mit 10 % auf die erste Bestellung |
| hellobubble.com | Gen-Z-Farbigkeit, Abschnitt "Meet the main attraction" für das Hauptprodukt, Community-Block |
| starface.world | Verspielte Marke, Bundles klar neben Einzelprodukten, Presse als Vertrauen |

## Der rote Faden (Reihenfolge der Sections)

Jede Section beantwortet die Frage, die der Besucher nach der vorherigen hat.

| # | Section | Frage des Besuchers | Inhalt |
| --- | --- | --- | --- |
| 1 | Angebotsleiste | Gibt es was für mich? | "10 % auf deine erste Bestellung" und "Versand mit DHL in 1 bis 3 Werktagen" |
| 2 | Header | Wo bin ich? | Logo, Shop, Sorten, So geht's, Über uns, Warenkorb |
| 3 | Hero | Was ist das? | "Duschmousse, die nach Lollipop duftet." plus ein Satz, was sie kann, Button "Jetzt shoppen", daneben Tiegel mit Schwamm und Ente auf Rosa |
| 4 | Vorteile-Leiste | Warum diese? | 96 % natürliche Inhaltsstoffe, Aloe Vera und Mandelöl, abgefüllt in Franken, Versand in 1 bis 3 Werktagen |
| 5 | Sorten-Shop | Welche nehme ich, was kostet sie? | Drei Produktkarten in den Sortenfarben, Duft, Größe 250 g oder 75 g, Preis, In den Warenkorb |
| 6 | Was ist Duschmousse? | Wie funktioniert das? | Drei Schritte in einer Reihe: Nehmen, Aufschäumen, Abspülen. Für Gesicht, Körper und Rasur |
| 7 | Zubehör | Was brauche ich noch? | Netzschwamm und Badeente in den drei Sortenfarben, Link zum Zubehör |
| 8 | Inhaltsstoffe | Was ist drin? | Aloe Vera und Mandelöl hervorgehoben, volle INCI-Liste vom Etikett aufklappbar |
| 9 | Markenwelt und Gründerin | Wer steckt dahinter? | "For skin, soul and sisterhood." mit dem Blasen-Streifen aus v1, Veronika, Ladies Wiesn 2026 |
| 10 | FAQ | Letzte Zweifel | Lieferung, Zahlung, Größen, Anwendung, Inhalt |
| 11 | Newsletter | Bleib dabei | 10 % auf die erste Bestellung |
| 12 | Footer | Rechtliches, Kontakt | Links, Zahlarten als Text, Impressum, Datenschutz, Widerruf |

Bewusst nicht enthalten, weil es nichts Echtes gibt: Bewertungen, Presse, UGC, Bundles mit Preisvorteil. Für Bewertungen bleibt im Plan ein Platz nach Section 5, sobald eine Review-App läuft.

## Global Constraints

- Nur lokal. Kein Commit, kein Push, kein Upload. Das Repo nicht überschreiben.
- Keine Gedankenstriche als Satzzeichen, nie "Globalists".
- Preise kommen im echten Shop nur aus Shopify (`product.price | money`). In der Vorschau sind Beispielpreise in `preview/fixtures/products.json` und als Beispiel markiert. Im Theme steht kein Preis fest.
- Nichts erfinden: keine Bewertungen, Sterne, Kundenzahlen, Presse.
- Marke bleibt: Ostrich Sans 900 für Display, Barlow Condensed als Ersatz für Trade Gothic, CI-Farben aus v1.
- Die Antwort auf "Was ist das?" steht im `h1` auf dem ersten Screen. Der erste Kauf-Button ist ohne Scrollen sichtbar, auf 390px Breite inklusive.
- taste-skill Hausregeln gelten weiter. Produktkarten sind der einzige erlaubte Kartenblock, ohne Rahmen und Schatten, jede in ihrer Sortenfarbe.

## Review Focus

- Produkt ohne Bild oder ohne Preis: Karte bleibt sauber, kein "0,00 €". (Task 3)
- Nur eine Variante (z. B. nur 250 g): kein leeres Auswahlfeld. (Task 3)
- Kollektion leer oder nicht gesetzt: Section zeigt einen Link zum Shop statt einer leeren Fläche. (Task 3)
- Phone 390px: Hero-Button und Produktpreis im ersten bzw. zweiten Screen sichtbar. (Task 2, 3)
- Ohne JavaScript funktioniert "In den Warenkorb" als normales Formular. (Task 3)

---

### Task 1: Vorschau mit Produkten und Angebotsleiste

**Files:** Create `preview/fixtures/products.json`, `theme/sections/announcement.liquid`. Modify `preview/shopify.mjs`, `theme/layout/theme.liquid`.

**Interfaces:** Produces `collections` und `all_products` im Render-Kontext, je Produkt `title`, `handle`, `url`, `price` (Cent), `available`, `featured_image` (Pfad), `variants[]` mit `id`, `title`, `price`, `available`, `metafields.soapsister.scent`, `metafields.soapsister.colour` (pink, white, blue).

- [ ] Test `announcement shows offer and delivery` und `preview exposes the duschmousse collection with three products`, RED sehen.
- [ ] Implementieren, GREEN.

### Task 2: Hero, Produkt zuerst

**Files:** Create `theme/sections/hero-product.liquid`. Modify `theme/templates/index.json`, `base.css`.

**Interfaces:** Settings `heading`, `text`, `cta_label`, `cta_link`, `image`, `secondary_label`, `secondary_link`.

- [ ] Test `hero h1 says what the product is` (enthält "Duschmousse"), `hero has a primary shop button`, RED.
- [ ] Implementieren: links Text, rechts Lollipop-Tiegel mit Schwamm und Ente auf Rosa, groß. GREEN.

### Task 3: Vorteile-Leiste und Sorten-Shop

**Files:** Create `theme/sections/usp-bar.liquid`, `theme/sections/product-shop.liquid`, `theme/snippets/product-card.liquid`.

**Interfaces:** `product-card` nimmt `product`, rendert Bild, Titel, Duft, Preis (nur wenn > 0), Varianten-Auswahl (nur wenn mehr als eine), Formular `form 'product'` mit `id` und Button "In den Warenkorb". Die Kartenfarbe kommt aus `metafields.soapsister.colour`.

- [ ] Tests: drei Karten mit Preis und Button, keine leere Auswahl bei einer Variante, Fallback-Link bei leerer Kollektion, kein "0,00 €". RED.
- [ ] Implementieren. GREEN.

### Task 4: Was ist Duschmousse? und Zubehör

**Files:** Create `theme/sections/how-to.liquid`, `theme/sections/accessories.liquid`.

- [ ] Tests: drei Schritte in Reihenfolge mit Bild, Zubehör zeigt Schwamm und Ente in drei Farben. RED.
- [ ] Implementieren, GREEN.

### Task 5: Inhaltsstoffe, Markenwelt, FAQ, Newsletter, Footer

**Files:** Create `theme/sections/ingredients.liquid`, `theme/sections/brand-story.liquid`. Reuse `faq`, `signup`, `footer`. Remove from `index.json`: `hero-sentence`, `flavours`, `how-it-works`, `features-paragraph`, `about-founder` (Dateien bleiben im Theme).

- [ ] Tests: INCI-Liste in `details`, Markenwelt hat den Claim und Veronika, Reihenfolge der Sections im Template entspricht der Tabelle. RED.
- [ ] Implementieren, GREEN.

### Task 6: Gate, Blick, Bericht

- [ ] Alle Tests, `lint.mjs`, `inspect.mjs` mit 0 FAIL.
- [ ] Screenshots bei 1440, 768, 390 ansehen und prüfen: Versteht man in fünf Sekunden, was es ist und was man tun soll?
- [ ] CDP-Test: In den Warenkorb absenden ohne JS erzeugt einen POST an `/cart/add`.
- [ ] Bericht an Manuel.
