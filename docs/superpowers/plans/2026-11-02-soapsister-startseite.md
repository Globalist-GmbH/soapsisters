# Soapsister Startseite Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Eine Shopify-Liquid-Startseite für Soapsister bauen, die dem CI-Guide-Moodboard folgt, und lokal im Browser vorzeigbar machen.

**Architecture:** Ein Online-Store-2.0-Theme unter `theme/` (layout, `templates/index.json`, eine Section pro Seitenabschnitt, ein CSS, ein JS). Weil die Shopify CLI nicht installiert und kein Dev-Store-Login vorhanden ist, rendert ein kleiner Node-Server unter `preview/` das Theme mit liquidjs und simulierten Shopify-Objekten. Die Seite wird mit taste-skill `inspect.mjs` und `lint.mjs` geprüft.

**Tech Stack:** Shopify Liquid (OS 2.0, JSON-Templates), CSS mit Custom Properties, Vanilla JS, Node 24 (`/Users/manue/.local/node/bin/node`), liquidjs, `node:test`.

**Spec:** `docs/superpowers/specs/2026-11-02-soapsister-startseite-design.md`, Direction in `.taste-skill/direction.json`.

## Global Constraints

- Nur lokal. Kein `git add`, `git commit`, `git push`, kein Schreiben in das Remote `manuelkuehn13/soapsisters`, kein Shopify-Upload. Das Repo darf nichts überschrieben bekommen.
- Keine Gedankenstriche (Em-Dashes, En-Dashes als Satzzeichen) in Texten, Code-Kommentaren und Berichten. Komma, Doppelpunkt oder Punkt nehmen.
- Das Wort "Globalist" immer im Singular, nie "Globalists".
- Sichtbare Texte auf Deutsch, Claim und Sublines in Englisch wie im CI-Guide ("For skin, soul and sisterhood.", "Together in care.").
- Farben exakt: Cool Gray 1C `#EAEDE8`, Cool Gray 5C `#CAC8C4`, Lollipop `#E08FBC` und `#751F65`, Marshmallow `#21B5EA` und `#1D3F51`.
- Schriften: Headline Ostrich Sans, Subline und Body Trade Gothic Cond. (Ersatz laut Task 1). Maximal zwei Schriften.
- taste-skill Hausregeln: Headlines höchstens zwei Zeilen bei 1440, 768 und 390 Pixel, ein `h1` mit Titel auf dem ersten Screen, Überschrift in jeder Section, keine Eyebrows, kein Monospace, keine Nummerierung, keine Haarlinien, keine Verläufe, keine Schatten im Ruhezustand, keine Icon-Karten, Fließtext mindestens 16px und volle Tintenfarbe.
- Nichts erfinden: keine Preise, Bewertungen, Pressestimmen, Kundenzahlen. Beispieltexte werden im Bericht aufgelistet.
- Bilder: nur Bilder aus dem CI-Guide. Neue Bilder über Artlist erst nach einem von Manuel freigegebenen Storyboard.
- Zugangsdaten (DNS-Login in der Drive-Datei) werden nie verwendet oder kopiert.

## Review Focus

- Kein JavaScript: Die Sortenwahl muss per Radio und CSS wechseln, die Seite bleibt lesbar. (Task 4)
- Schmales Fenster 320px und langes Wort "SISTERHOOD" bei 21vw: kein horizontaler Scroll, Headline höchstens zwei Zeilen. (Task 3)
- Gründerinnen-Portrait fehlt: Der Abschnitt "Über uns" muss ohne Bild sauber stehen, wenn die Einstellung leer ist. (Task 7)
- Kein Preis geliefert: Keine Section darf "0 €", "NaN" oder leere Preisfelder ausgeben. (Task 4)
- `prefers-reduced-motion`: Alle Inhalte bleiben sichtbar, auch wenn Skripte oder Animationen ausfallen. (Task 9)

## File Structure

- `preview/server.mjs`: Startet `http://localhost:4173`, rendert `theme/templates/index.json` mit liquidjs.
- `preview/shopify.mjs`: Simulierte Tags und Filter (`section`, `sections`, `schema`, `asset_url`, `image_url`, `t`) und Stub-Objekte (`shop`, `settings`, `routes`, `request`).
- `preview/test/render.test.mjs`: `node:test`-Tests gegen das gerenderte HTML.
- `theme/layout/theme.liquid`: Dokumentgerüst, Meta, `content_for_header`, Header- und Footer-Gruppe.
- `theme/templates/index.json`: Reihenfolge der Sections.
- `theme/sections/*.liquid`: `header`, `hero-sentence`, `flavours`, `how-it-works`, `features-paragraph`, `about-founder`, `faq`, `signup`, `footer`.
- `theme/assets/base.css`, `theme/assets/theme.js`, `theme/assets/img/*`: Tokens, Layout, Bilder.
- `theme/config/settings_schema.json`, `theme/locales/de.default.json`.

---

### Task 1: Vorschau-Harness und Theme-Gerüst

**Files:**
- Create: `preview/package.json`, `preview/server.mjs`, `preview/shopify.mjs`, `preview/test/render.test.mjs`
- Create: `theme/layout/theme.liquid`, `theme/templates/index.json`, `theme/config/settings_schema.json`, `theme/locales/de.default.json`, `theme/assets/base.css`
- Create: `.gitignore` mit `preview/node_modules/`, `.taste-skill/`, `.claude/`

**Interfaces:**
- Produces: `renderPage(templatePath: string): Promise<string>` in `preview/shopify.mjs`, liefert das komplette HTML. Der Server ruft es für `GET /` auf und liefert `theme/assets/*` unter `/assets/*`.
- Produces: CSS-Tokens in `base.css`: `--bg`, `--ink`, `--muted`, `--surface`, `--accent`, `--pink`, `--plum`, `--sky`, `--navy`, `--font-display`, `--font-text`, `--gutter`, `--section-gap` und die Typ-Stufen `--step-hero`, `--step-statement`, `--step-body`, `--step-small`.

- [ ] **Step 1: Failing test schreiben.** In `render.test.mjs`: `test('index renders one h1 and the layout shell')` mit `const html = await renderPage('theme/templates/index.json')`. Assertions: genau ein `<h1`, `<html lang="de"`, `<meta name="viewport"`, ein Link auf `/assets/base.css`.
- [ ] **Step 2: Test laufen lassen, Fehler bestätigen.** `cd preview && /Users/manue/.local/node/bin/node --test test/` erwartet FAIL ("renderPage" nicht definiert).
- [ ] **Step 3: Implementieren.** `npm install liquidjs` in `preview/`. `shopify.mjs` registriert die Tags `section`, `sections`, `schema` (schluckt den Inhalt), `stylesheet`, `javascript` und die Filter `asset_url`, `image_url`, `t`, `escape_once`, `money` (gibt leeren String bei fehlendem Preis). `theme.liquid` bindet `base.css` und `theme.js` ein.
- [ ] **Step 4: Schriften klären.** Ostrich Sans lokal als `theme/assets/fonts/` ablegen, wenn eine lizenzfreie Datei beschaffbar ist. Für Trade Gothic Cond. die Lizenz bei Veronika oder Harold Lazaro Design erfragen und bis dahin Barlow Condensed als Ersatz einbinden. Beides in `--font-display` und `--font-text` kapseln, damit der Tausch eine Zeile ist.
- [ ] **Step 5: Tests laufen lassen.** Erwartet PASS. Dann `node server.mjs`, `http://localhost:4173` öffnet eine leere Seite mit den Tokens.

### Task 2: Bild-Assets aus dem CI-Guide

**Files:**
- Create: `theme/assets/img/*.webp` (oder `.jpg`) mit festen Namen: `bubbles.jpg`, `swirl.png`, `billboard.jpg`, `duck-pink.png`, `duck-blue.png`, `duck-white.png`, `sponge-pink.png`, `sponge-blue.png`, `sponge-white.png`, `jar-lollipop.png`, `jar-coconut.png`, `jar-marshmallow.png`, `sofa.jpg`
- Create: `preview/test/assets.test.mjs`

**Interfaces:**
- Produces: Die Dateinamen oben. Alle Bilder haben eine Kante von höchstens 2000px, Fotos als JPG unter 400 KB, Freisteller als PNG mit Alpha oder auf hellem Grund für `mix-blend-mode: multiply`.

- [ ] **Step 1: Failing test.** `test('all dealt images exist and stay small')` prüft Existenz jeder Datei aus der Liste und Größe unter 500 KB.
- [ ] **Step 2: Test laufen lassen.** Erwartet FAIL.
- [ ] **Step 3: Bilder erzeugen.** Quelle ist die extrahierte Bildmenge in `/private/tmp/claude-501/-Users-manue-Documents-soapsisters/84d4c1cf-dbb3-4fce-b7f3-f2007a28ffe5/scratchpad/ci/img/` (pymupdf-Venv im Scratchpad). Die Tiegel-Renders im PDF haben das Label als Vektor, daher die drei Tiegel mit Label aus den Seiten "Die Sorten" und "Die Welt" in hoher Auflösung ausschneiden. Verkleinern und komprimieren mit Pillow.
- [ ] **Step 4: Test laufen lassen.** Erwartet PASS. Alle Bilder einmal ansehen, dass Ausschnitt und Label stimmen.

### Task 3: Hero mit Blasen-Satz

**Files:**
- Create: `theme/sections/header.liquid`, `theme/sections/hero-sentence.liquid`
- Modify: `theme/templates/index.json`, `theme/assets/base.css`
- Test: `preview/test/render.test.mjs`

**Interfaces:**
- Produces: Section-Schema `hero-sentence` mit den Settings `strip_image` (image_picker), `support_text` (textarea), `cta_label` (text), `cta_link` (url). Der Blasenstreifen ist ein Element mit der Klasse `.hero__bubble`, genau eine Versalhöhe hoch (in `em`), Verhältnis etwa 5:1.
- Produces: `header` mit Wortmarke, drei Textlinks (Sorten, So funktioniert es, Über uns) und einer Warenkorb-Aktion.

- [ ] **Step 1: Failing tests.** `test('hero h1 says the claim')`: `h1` enthält "For skin" und "sisterhood", das Wort "soul" ist für Screenreader im `h1` vorhanden (visuell durch den Streifen ersetzt). `test('hero has one primary action')`: genau ein `a.button` im Hero mit nicht leerem Label.
- [ ] **Step 2: Tests laufen lassen.** Erwartet FAIL.
- [ ] **Step 3: Implementieren.** Zwei Zeilen: "FOR SKIN, [Streifen]" und "AND SISTERHOOD." bei etwa 13vw Desktop, 21vw Phone, Streifen aus `bubbles.jpg`. Supporting Sentence: "Duschmousse aus München. Mit dem Schwamm aufschäumen, 96 % natürliche Inhaltsstoffe." Button: "Sorten ansehen", Ziel `#sorten`. Hintergrund `--bg`, Wortmarke als Link oben links.
- [ ] **Step 4: Tests laufen lassen.** Erwartet PASS. Dann `inspect.mjs` auf die Vorschau (siehe Task 10), erste Screenshots bei 1440, 768, 390 ansehen. Review-Focus-Fall 320px prüfen.

### Task 4: Sorten mit Live-Auswahl

**Files:**
- Create: `theme/sections/flavours.liquid`
- Modify: `theme/templates/index.json`, `theme/assets/base.css`, `theme/assets/theme.js`
- Test: `preview/test/render.test.mjs`

**Interfaces:**
- Produces: Section `flavours` (id-Anker `sorten`). Blocks vom Typ `flavour` mit den Settings `name`, `key` (lollipop, coconut, marshmallow), `jar`, `sponge`, `duck` (image_picker), `product` (product-Picker, optional), `note` (text). Pro Block ein Radio-Input und ein Label mit dem Sortennamen als große Zeile. Die gewählte Sorte setzt `--field` und `--on-field` über `:has(input:checked)`.
- Das JS ergänzt nur Tastatur- und Fokusverhalten, die Auswahl funktioniert ohne JS.

- [ ] **Step 1: Failing tests.** `test('three flavours render as radios with labels')`: drei `input[type=radio][name=flavour]`, jedes mit zugehörigem `label`. `test('no price output without product')`: HTML enthält weder "NaN" noch "0,00" noch "undefined".
- [ ] **Step 2: Tests laufen lassen.** Erwartet FAIL.
- [ ] **Step 3: Implementieren.** Feldfarben je Sorte: Lollipop `#E08FBC` mit Tinte `#751F65`, Marshmallow `#21B5EA` mit `#1D3F51`, Coconut `#EAEDE8` mit Tinte `#1D3F51`. Drei große Sortennamen gestapelt, das Set (Tiegel, Schwamm, Ente) der gewählten Sorte steht davor mit `mix-blend-mode: multiply`. Link "Zum Produkt" erscheint nur, wenn `product` gesetzt ist. Kontrast der Texte auf jedem Feld mindestens 4,5:1 prüfen.
- [ ] **Step 4: Tests laufen lassen.** Erwartet PASS. Im Browser alle drei Sorten durchklicken, mit Tastatur (Pfeiltasten) bedienen, mit JavaScript aus (DevTools) wiederholen.

### Task 5: So funktioniert es, ein Verb pro Panel

**Files:**
- Create: `theme/sections/how-it-works.liquid`
- Modify: `theme/templates/index.json`, `theme/assets/base.css`
- Test: `preview/test/render.test.mjs`

**Interfaces:**
- Produces: Section `how-it-works` mit Blocks `step` (`verb`, `sentence`, `image`). Drei Panels: Nehmen, Aufschäumen, Abspülen, jedes `100svh` mit klebendem Verb (`position: sticky`).

- [ ] **Step 1: Failing test.** `test('three verbs in order')`: die Verben stehen in der Reihenfolge Nehmen, Aufschäumen, Abspülen im HTML, jedes Panel hat ein Bild mit nicht leerem `alt`. Die Section hat eine Überschrift (auch visuell versteckt erlaubt).
- [ ] **Step 2: Tests laufen lassen.** Erwartet FAIL.
- [ ] **Step 3: Implementieren.** Sätze aus dem CI-Guide: "Für den extra Fluff mit dem Schwamm aufschäumen." Bilder: Swirl, Bubbles, Wolke. Verb in der Tintenfarbe, die auf dem jeweiligen Bild getestet ist (kein `difference`-Blend). Scrim nur in der Ecke des Satzes. Anwendungsbereiche (Gesicht, Körper, Rasur) nur nennen, wenn Manuel sie am Etikett bestätigt.
- [ ] **Step 4: Tests laufen lassen.** Erwartet PASS.

### Task 6: Inhalt als Absatz mit Bildwörtern

**Files:**
- Create: `theme/sections/features-paragraph.liquid`
- Modify: `theme/templates/index.json`, `theme/assets/base.css`
- Test: `preview/test/render.test.mjs`

**Interfaces:**
- Produces: Section `features-paragraph` mit einem `richtext`-Setting `text`, Blocks `slot` (`image`, `after_word`) für höchstens vier Inline-Bilder, ein Button-Link darunter.

- [ ] **Step 1: Failing test.** `test('features is one paragraph with at most four inline slots')`: genau ein `p.features__text`, höchstens vier `.features__slot`, Textlänge zwischen 35 und 50 Wörtern.
- [ ] **Step 2: Tests laufen lassen.** Erwartet FAIL.
- [ ] **Step 3: Implementieren.** Text nur aus gesicherten Fakten: "96 % natürliche Inhaltsstoffe, mit Aloe Vera und Mandelöl, in drei Sorten, die nach Lollipop, Coconut und Marshmallow duften." Slots mit Schwamm, Ente, Tiegel. Schriftgröße höchstens 36px Desktop (Statement-Regel), sonst zählt es als Headline.
- [ ] **Step 4: Tests laufen lassen.** Erwartet PASS.

### Task 7: Über uns mit optionalem Portrait

**Files:**
- Create: `theme/sections/about-founder.liquid`
- Modify: `theme/templates/index.json`, `theme/assets/base.css`
- Test: `preview/test/render.test.mjs`

**Interfaces:**
- Produces: Section `about-founder` mit `portrait` (image_picker, leer erlaubt), `statement` (richtext), drei Fakten (`Ort`, `Seit`, `Kontakt`). Ohne Portrait rendert die Section keinen Bildplatz und keine leere Lücke.

- [ ] **Step 1: Failing tests.** `test('about renders without portrait')` und `test('about floats portrait when set')`.
- [ ] **Step 2: Tests laufen lassen.** Erwartet FAIL.
- [ ] **Step 3: Implementieren.** Beispieltext als solcher markiert in `settings_data`-Default: "Veronika Löwen hat Soapsister in München gegründet." Fakten: München, 2026, hello@soapsister.de. Kein KI-Bild als Gründerin.
- [ ] **Step 4: Tests laufen lassen.** Erwartet PASS.

### Task 8: FAQ, Newsletter-Abschluss, Footer

**Files:**
- Create: `theme/sections/faq.liquid`, `theme/sections/signup.liquid`, `theme/sections/footer.liquid`
- Modify: `theme/templates/index.json`, `theme/assets/base.css`
- Test: `preview/test/render.test.mjs`

**Interfaces:**
- Produces: `faq` mit Blocks `qa` (`question`, `answer`), alle Antworten offen. `signup` mit einem E-Mail-Feld und einem Button, Formular `form 'customer'` mit `contact[tags]` Wert `newsletter`. `footer` mit der E-Mail als Display-Zeile und Links zu Impressum, Datenschutz, Widerruf.

- [ ] **Step 1: Failing tests.** `test('faq answers are all open and sourced')`: keine `details`-Elemente, mindestens vier `qa`, keine Antwort enthält "Versandkosten" oder "Retoure" (Daten offen). `test('signup has labelled email field')`: `label[for]` passt zum Input. `test('footer email is a mailto link')`.
- [ ] **Step 2: Tests laufen lassen.** Erwartet FAIL.
- [ ] **Step 3: Implementieren.** FAQ aus gesicherten Daten: Lieferzeit 1 bis 3 Werktage per DHL, Zahlarten (PayPal, Apple Pay, Kreditkarte, Klarna Rechnung, Geschenkkarte), Inhaltsstoffe (96 % natürlich, Aloe Vera, Mandelöl), Anwendung (mit dem Schwamm aufschäumen). Abschluss: Blueprint "cta" aus der Direction passt nicht zu einem einzelnen Newsletter-Formular, daher `node /Users/manue/.claude/skills/taste-skill/scripts/draw.mjs ... --alternatives cta` ausführen und die Variante mit einem Formular wählen, die Wahl im Bericht nennen. Der Rabatt "10 % auf die erste Bestellung" steht so im Angebot und im Auftrag. Das Formular ist nur eine Attrappe, bis Klaviyo angebunden ist. Footer-Feld in `#E08FBC`, Display-Zeile `hello@soapsister.de`.
- [ ] **Step 4: Tests laufen lassen.** Erwartet PASS.

### Task 9: Bewegung und Barrierefreiheit

**Files:**
- Modify: `theme/assets/theme.js`, `theme/assets/base.css`
- Test: `preview/test/render.test.mjs`

**Interfaces:**
- Produces: Das Modul `reveal` in `theme.js` (IntersectionObserver, setzt `.is-in` einmal pro Element). Signatur-Bewegung: Blasenstreifen öffnet sich per `clip-path` in etwa 1,1 Sekunden. Eingänge für Überschrift, Text und Bild jeder Section gestaffelt um 60 bis 90 ms, nur `transform` und `opacity`.

- [ ] **Step 1: Failing test.** `test('content is visible without the reveal class')`: im CSS ist `.reveal` nur unter `@media (prefers-reduced-motion: no-preference)` und nur mit `.js` am `html` versteckt.
- [ ] **Step 2: Test laufen lassen.** Erwartet FAIL.
- [ ] **Step 3: Implementieren.** Fokusringe sichtbar, Buttons mit Press- und Hover-Zustand, Alt-Texte für jedes Bild, Landmarken (`header`, `main`, `footer`).
- [ ] **Step 4: Test laufen lassen.** Erwartet PASS.

### Task 10: Gate, Blick, Bericht

**Files:**
- Modify: alle `theme/` Dateien nach Befund

- [ ] **Step 1: Lint.** `/Users/manue/.local/node/bin/node /Users/manue/.claude/skills/taste-skill/scripts/lint.mjs theme` erwartet keine Treffer.
- [ ] **Step 2: Inspector.** Server starten, dann `/Users/manue/.local/node/bin/node /Users/manue/.claude/skills/taste-skill/scripts/inspect.mjs http://localhost:4173/` erwartet 0 FAIL bei 1440, 768 und 390. Jede WARN bearbeiten.
- [ ] **Step 3: Anschauen.** Alle Screenshots in `.taste-skill/inspect/` öffnen, nach `references/critique.md` bewerten, die drei größten Probleme beheben, wiederholen, höchstens drei Runden.
- [ ] **Step 4: Alle Tests.** `cd preview && /Users/manue/.local/node/bin/node --test test/` erwartet alles PASS.
- [ ] **Step 5: Bericht an Manuel.** Direction samt Seed, die Idee, das Live-Element, Scores, Beispieltexte zum Tauschen, die Schriftlücke, die Lücken aus der Spec. Kein Commit, kein Push. Frage, ob die Entscheidungen im Globalist OS festgehalten werden sollen.

## Self-Review

- Spec-Abdeckung: Hero (Task 3), Sorten und Live-Element (4), Anwendung (5), Inhalt (6), Gründerin (7), Fragen, Abschluss, Footer (8), Bewegung (9), Gate (10). Marke, Farben und Schriften in Task 1 und den Global Constraints.
- Typkonsistenz: `renderPage`, die Token-Namen und die Dateinamen der Bilder sind in Task 1 und 2 definiert und werden danach unverändert genutzt.
- Proportion: Der Plan nennt Dateien, Schnittstellen, Testnamen und feste Werte, keine Funktionskörper.
