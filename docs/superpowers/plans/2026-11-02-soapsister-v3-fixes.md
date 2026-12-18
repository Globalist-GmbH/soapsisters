# Soapsister v3: Review-Fixes A bis D Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Alle Befunde aus `docs/superpowers/reviews/2026-11-02-startseite-v2-review.md` umsetzen: Fehler (A), Design Richtung CI (B), Conversion (C), rechtliche Platzhalter und fehlende Shop-Vorlagen (D).

**Architecture:** Gleiches Theme. Neue Vorlagen für Produkt, Warenkorb, Kollektion usw. baut ein paralleler Agent in eigenen Dateien (`sections/main-*.liquid`, `templates/*.json`, `assets/pages.css`). Startseite, Layout, `base.css`, `theme.js` und der Slide-in-Warenkorb liegen bei mir. Die Vorschau bekommt Mock-Endpunkte `/cart.js`, `/cart/add.js`, `/cart/change.js`.

**Spec:** Review-Datei oben, Spec v1, Plan v2.

## Global Constraints

Wie Plan v2. Zusätzlich: Rechtliche Texte sind Platzhalter, als Theme-Settings editierbar und im Bericht als "von Kundin/Anwalt prüfen" markiert. Keine neuen Tatsachen erfinden; wo Daten fehlen, rendert das Element nicht (z. B. Gratisversand-Leiste ohne Schwelle).

## Tasks

1. **Bilder:** Tiegel hochaufgelöst (bis 2000px) aus dem PDF rendern und per GrabCut freistellen; Swirl ohne Schriftreste. Test: Dateien existieren, PNG mit Alpha, Kanten transparent.
2. **Fehler A:** Nav-Anker, Mobile-Menü (`details`), Reveal-Selektor und designMode, Claim mit sichtbarem "soul", Fokusring auf Plum, `lang="en"`, Buttons mit Produktname im versteckten Text, forced-colors, 320px-Fixes, `&nbsp;` bei Einheiten, Print-CSS, toter Code raus, `theme_info`, SEO-Kopf.
3. **Design B:** Hero auf Rosa mit drei freigestellten Tiegeln, Karten mit Freisteller auf Sortenfarbe, Coconut in Cool Gray, Zubehör als Feelgood-Set je Sorte, abwechslungsreiche Section-Köpfe, ruhigeres Ende (Footer normal hoch), Inhaltsstoffe auf Cool Gray 5C mit eigenem Marker, FAQ-Titel im System, USP-Band leiser.
4. **Conversion C:** Hero mit Wechselgrund und "ab"-Preis aus Shopify, Schwamm-Upsell im Slide-in-Warenkorb, AJAX-Warenkorb mit Gratisversand-Leiste (nur mit Setting), Zahlarten im Footer aus `shop.enabled_payment_types`.
5. **Recht D:** Grundpreis aus `variant.unit_price`, Steuer- und Versandhinweis als Setting mit Link, Newsletter-Einwilligung und Angebotsbedingungen als Settings, Footer-Links AGB, Versand und Zahlung, Cookie-Einstellungen, FAQ "Nicht zum Verzehr", Claim "natürlichen Ursprungs".
6. **Vorlagen D9 (Agent):** product, collection, list-collections, cart, page, search, 404, password (+ layout), gift_card, customers/*.
7. **Gate:** Tests, Lint, Inspector, CDP-Checks, Abschluss-Review.
