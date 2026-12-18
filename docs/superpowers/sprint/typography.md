# Typografie nach CI (Runde 2)

Stand: 02.11.2026. Quelle: CI-Guide Harold Lazaro, S. 5 "Die Schriften" (ci.pdf). Vergleichsbogen: `/private/tmp/claude-501/-Users-manue-Documents-soapsisters/84d4c1cf-dbb3-4fce-b7f3-f2007a28ffe5/scratchpad/sprint2/typo/compare.png`, Ostrich-Vergleich: `.../sprint2/typo/ostrich-compare.png`.

## Was die CI wirklich setzt (aus dem PDF gemessen)

Die Schriften sind im PDF eingebettet, die Werte stammen direkt aus den Textobjekten von S. 5 (Schriftname, Größe, Abstand zwischen den Zeichen), nicht aus dem Augenmaß.

| Rolle | Schnitt im PDF | Größe | Laufweite | Zeilenabstand | Schreibweise |
|---|---|---|---|---|---|
| Headline | OstrichSans-Heavy | 58,5 pt | 50/1000 em | Musterzeilen 28 pt bei 28,5 pt | Versalien |
| Subline | TradeGothicLTStd-Cn18 (Condensed No. 18) | 20 pt | 100/1000 em | 23 pt bei 20 pt (1,15) | Versalien |
| Body | TradeGothicLTStd-Cn18 | 9 pt | 20/1000 em | 13 pt bei 9 pt (1,44) | Satzschreibung |
| Micro-Typographie | TradeGothicLTStd-Cn18 | 9 pt (Beschriftungen 8 pt) | 50/1000 em ("JUNE 2026", "MUNICH"), 100/1000 em bei der 12-pt-Zeile "TOGETHER IN CARE" | einzeilig | Versalien |
| Hervorhebung | TradeGothicLTStd-BdCn20 (Bold Condensed No. 20), auf dem Plakat S. 5 | | 50/1000 em | | |

Verhältnis Headline : Subline : Body in der CI: 6,5 : 2,2 : 1.

## Entscheidung 1: Ostrich Sans 900

Gebündelt sind `ostrich-sans-latin-400/700/900`. 400 ist der dünne Schnitt (Stamm 0,04 der Versalhöhe), 700 ist der Inline-Schnitt (doppelte Linie), 900 ist Heavy. Die CI nutzt OstrichSans-Heavy. Gemessen bei gleicher Versalhöhe: Stamm CI 0,148 gegen 900 0,129, Lauflänge "TOGETHERINCARE" CI 7,81 gegen 900 7,54 Versalhöhen. Damit ist 900 der richtige Schnitt (siehe ostrich-compare.png). Nur 900 wird geladen. 400 und 700 liegen unbenutzt in assets.

### Umlaute: Soap Display (Runde 3, 02.11.2026)

Der gebündelte Schnitt Ostrich Sans 900 (Tyler Finck, "Ostrich Sans Black") hat keine Glyphen für Ä, Ö, Ü, É und €. Jede Headline mit Umlaut fiel deshalb auf Arial Narrow bzw. die Systemschrift zurück (UNSERE DÜFTE, NEUE DÜFTE ZUERST, AUFSCHÄUMEN, ABSPÜLEN, ÜBERSICHT). Lösung: `theme/assets/soap-display-900.woff2`, eine Ableitung des 900er-Schnitts mit fontTools. Ä Ö Ü (und ä ö ü) sind aus den Ostrich-Formen A, O, U plus zwei quadratischen Punkten in Stammstärke-Logik gebaut (150 Einheiten, 80 über der Versalhöhe), É aus E plus schrägem Balken, € aus dem Ostrich-C mit zwei Querbalken. "Ostrich Sans" ist laut OFL ein Reserved Font Name, die Ableitung heißt deshalb **Soap Display** und steht als erster Name in `--font-display`. Die OFL-Datei `ostrich-sans-OFL.txt` bleibt, die Lizenz gilt auch für die Ableitung. Das Original `ostrich-sans-latin-900-normal.woff2` bleibt als Quelle liegen und wird nicht mehr geladen. Bauskript: `scratchpad/sprint3/global/build_soap_display.py`. Offen: Harold Lazaro nach einer OstrichSans-Heavy mit Umlauten fragen; kommt sie, ersetzt sie die Datei unter demselben Familiennamen.

Laufweite: Die CI sperrt mit 50/1000 em, bei einer Versalhöhe von 0,675 em im CI-Font. Der Webfont hat eine Versalhöhe von 0,735 em. Gleiche Lücke im Verhältnis zur Versalhöhe (0,074) ergibt im Web `--track-display: .055em`. Negative Laufweite ist in base.css komplett entfernt.

Zeilenabstand: In der CI stehen Headline-Zeilen 1,45 Versalhöhen auseinander. Umgerechnet auf den Webfont sind das `--lh-display: 1.05` (vorher .9).

Größen: Für gleiche Versalhöhe wie die CI ist der Webfont um den Faktor 0,92 kleiner zu setzen (0,675 / 0,735).

## Entscheidung 2: Ersatz für Trade Gothic Condensed bis zur Lizenz

Verglichen bei gleicher Versalhöhe und mit den CI-Laufweiten (Subline 100, Micro 50, Body 20), Referenz ist der aus dem PDF gezogene Trade-Gothic-Schnitt selbst. Alle Kandidaten haben die SIL Open Font License 1.1 (laut Fontsource-API) und dürfen selbst gehostet werden.

| Kandidat | x-Höhe / Versal | Stamm / Versal | Breite Versalien | Breite Gemeine | Abweichung gesamt |
|---|---|---|---|---|---|
| **Trade Gothic Cn18 (CI)** | 0,722 | 0,111 | 6,17 | 9,74 | 0 |
| **Barlow Condensed 400** | 0,727 | 0,101 | 6,01 | 9,76 | **0,13** |
| Saira Condensed 400 | 0,739 | 0,109 | 6,52 | 10,28 | 0,16 |
| Sofia Sans Condensed 400 | 0,740 | 0,107 | 6,62 | 10,24 | 0,19 |
| Pathway Gothic One 400 | 0,777 | 0,115 | 5,37 | 9,03 | 0,32 (kein Bold) |
| Oswald 400 | 0,710 | 0,136 | 5,83 | 8,79 | 0,39 |
| Sofia Sans Extra Condensed 400 | 0,742 | 0,098 | 5,30 | 8,30 | 0,43 |
| Roboto Condensed 400 | 0,741 | 0,126 | 7,29 | 10,99 | 0,47 |
| Archivo Narrow 400 | 0,768 | 0,123 | 7,85 | 10,50 | 0,52 |
| Antonio 400 | 0,849 | 0,116 | 4,71 | 8,62 | 0,57 |
| IBM Plex Sans Condensed 400 | 0,743 | Serifen am I | 7,93 | 11,59 | zu breit, eigene Formensprache |

Die Subline "FOR SKIN, SOUL AND SISTERHOOD" läuft in Trade Gothic und in Barlow Condensed exakt gleich lang (695 px im Bogen). Saira ist 3 % breiter und hat eckige Rundungen, Sofia Sans ist 6 % breiter.

Bold (geprüft an den Zeichen W E A T S U D I O, die im PDF als BdCn20 vorliegen): CI Stamm 0,174, Breite "STUDIO" 3,63. Barlow Condensed 600: 0,164 und 3,60. Barlow 700 ist schon zu fett (0,199).

**Gewählt: Barlow Condensed 400 für Regular (Condensed No. 18) und Barlow Condensed 600 für Bold (Bold Condensed No. 20).** Grund: nächste Breite, gleiche x-Höhe, gleiche geringe Strichstärkenkontrast-Logik, beide Schnitte vorhanden. Unterschied, den man sieht: Barlow hat leicht gerundete Ecken und ein etwas runderes O, Trade Gothic ist härter. Das verschwindet erst mit der lizenzierten Schrift.

Laufweiten werden 1:1 aus der CI übernommen, weil Barlow fast dieselbe Versalhöhe hat (0,695 em gegen 0,720 em).

Lizenzen: `theme/assets/barlow-condensed-OFL.txt`, `theme/assets/ostrich-sans-OFL.txt`. Der ungenutzte Schnitt `barlow-condensed-latin-500-normal.woff2` ist gelöscht, 400 und 600 bleiben (auch password.liquid und gift_card.liquid nutzen sie).

## Tokens (theme/assets/base.css)

- `--font-display: 'Soap Display', 'Arial Narrow', sans-serif` (Soap Display = Ostrich Sans 900 mit Umlauten, siehe oben)
- `--font-text: 'Soap Text', 'Trade Gothic Next Condensed', 'Trade Gothic LT Std', 'Barlow Condensed', 'Arial Narrow', sans-serif`. 'Soap Text' ist die Schrift aus dem Theme (jetzt Barlow, später Trade Gothic). Der Body setzt `font-stretch: condensed`, damit eine lokal installierte Trade Gothic in der Condensed-Variante greift und nicht im breiten Schnitt.
- Gewichte: `--weight-display: 900`, `--weight-text: 400`, `--weight-bold: 600`. Kein 500 mehr: die CI kennt nur Regular und Bold.
- Laufweiten: `--track-display: .055em`, `--track-subline: .1em`, `--track-micro: .05em`, `--track-body: .02em`.
- Zeilenabstand: `--lh-display: 1.05`, `--lh-subline: 1.15`, `--lh-body: 1.45`, `--lh-micro: 1.3`.
- Größen: `--step-headline` (= `--step-display`, clamp 48 bis 120 px), `--step-subline` (clamp 22 bis 36 px; `--step-statement` ist seit Runde 3 entfernt, siehe Rollen im Shop), `--step-body` 18 px, `--step-small` 15 px, `--step-micro` 14 px.

Rollenklassen für alle Sektionen: `.t-headline`, `.t-subline` (versal, 0,1 em), `.t-body`, `.t-micro` (klein, versal, 0,05 em), dazu `.t-bold`. Wer eine Sektion baut, setzt Schrift nur noch über diese Klassen oder Tokens, nie mit eigenem font-family, Gewicht oder Laufweite.

## Trade Gothic einsetzen (eine Zeile)

1. Lizenzierte Webfonts von Harold Lazaro bzw. der Kundin als `trade-gothic-next-condensed-400-normal.woff2` (Condensed Regular, entspricht No. 18) und `trade-gothic-next-condensed-600-normal.woff2` (Bold Condensed, entspricht No. 20) in `theme/assets` legen. Der Dateiname muss nur dem Muster `<name>-400-normal.woff2` / `<name>-600-normal.woff2` folgen.
2. In `theme/layout/theme.liquid` die eine Zeile ändern:
   `{%- assign text_font = 'barlow-condensed-latin' -%}` wird `{%- assign text_font = 'trade-gothic-next-condensed' -%}`.
3. Fertig. Die @font-face-Regeln decken die Gewichte 300 bis 500 und 600 bis 900 ab, Preload und alle Tokens laufen mit. Nach dem Tausch prüfen, ob Trade Gothic eine etwas andere Versalhöhe hat (CI-Font 0,720 em): wenn ja, nur `--step-body` und `--step-subline` nachziehen.

Lizenznachweis für Web gehört zu den Dateien (offener Punkt bei der Kundin).

## Farben (base.css)

Neu in :root: `--coconut #EAEDE8`, `--coconut-dark #CAC8C4`, `--pink #E08FBC`, `--plum #751F65`, `--sky #21B5EA`, `--navy #1D3F51`, `--bill-grey #7F8486`, `--bill-pink #F2619D`, `--bill-blue #375DA8`, `--ink #1D1D1B`, `--white #FFFFFF`. `--bg` und `--surface` zeigen jetzt auf Coconut und Coconut dunkel.

In base.css ersetzt:
- `--muted: #55574f` war keine CI-Farbe. Jetzt `--muted: var(--ink)`. Die einzige graue CI-Farbe (#7F8486) hat auf Coconut nur 3,2:1 und fällt als Text durch. Für Linien und Rahmen gibt es `--line: var(--bill-grey)`. Hinweis: dadurch werden alle Grundpreise und Hinweise, die `--muted` nutzen, in Ink gesetzt. Hierarchie dann über Größe und Gewicht.
- `rgba(255, 255, 255, .6)` (halbtransparentes Weiß, ergibt Pastell auf Pink) in .card__size und .feelgood__item: jetzt Weiß bzw. transparent mit Rahmen in der dunklen Sortenfarbe.
- Platzhalter im Newsletter-Feld: jetzt Plum statt Grau.
- Bleibt und wird gemeldet: `rgba(29, 29, 27, .45)` als Abdunklung hinter dem Warenkorb (Ink mit Transparenz, keine Fläche im Layout).

Kontrast (WCAG): Plum auf Pink 4,12:1, das reicht nur für große Schrift (ab 24 px oder 18,7 px fett). Kleiner Text auf Pink in Ink (7,09:1). Weiß auf Pink 2,38:1 und Weiß auf Sky 2,37:1 fallen durch. Navy auf Sky 4,71:1 geht. Weiß auf Plum 9,81:1, Weiß auf Navy 11,16:1.

## Offen bei anderen Dateien

Negative Laufweite steht noch in hero.css Z. 26, home.css Z. 26, pages.css Z. 8, pdp.css Z. 52. Eigene Schriftgewichte 500/700 und eigene Laufweiten (.08em, .1em) in home.css, pdp.css, hero.css. Nicht-CI-Farben und Verläufe in home.css (rund 30 Pastellwerte, 8 Verläufe), pdp.css (13 Werte, 7 Verläufe), hero.css (5 Werte, 6 Verläufe). password.liquid und gift_card.liquid laden Barlow direkt und sollten auf die 'Soap Text'-Regel umgestellt werden.

## Rollen im Shop (Runde 3)

Stand 02.11.2026. Regel: Jeder Text im Shop gehört zu genau einer der vier CI-Rollen von S. 5. Eine fünfte Rolle gibt es nicht mehr. Die frühere "Statement"-Rolle (Barlow in Satzschreibung bei 22 bis 36 px, Zeilenabstand 1,2) und das Token `--step-statement` sind aus base.css und pages.css entfernt. Größere Satzschreibung ohne Versalien und ohne 0,1 em Laufweite ist keine CI-Rolle.

Eine Rolle ist Schrift + Schnitt + Laufweite + Schreibweise. Innerhalb einer Rolle darf die Größe aus der Liste unten wechseln, sonst nichts.

| Rolle | Klasse | Schrift, Schnitt | Laufweite | Schreibweise | Zeilenabstand | Größen-Tokens |
|---|---|---|---|---|---|---|
| Headline | `.t-headline` | Soap Display = Ostrich Sans 900 mit Umlauten (`--font-display`, `--weight-display`) | `--track-display` (.055em) | Versalien | `--lh-display` | `--step-hero` (Bühne), `--step-headline` (Sektion, = `--step-display`), `--step-headline-s` (Karten, Blöcke, Drawer, `.t-headline--s`) |
| Subline | `.t-subline` | Trade Gothic Cn18, Ersatz Barlow Condensed 400 | `--track-subline` (.1em) | Versalien | `--lh-subline` | `--step-subline` |
| Body | `.t-body` | Trade Gothic Cn18, Ersatz Barlow Condensed 400 | `--track-body` (.02em) | Satzschreibung | `--lh-body` | `--step-body` (18 px), `--step-small` (15 px, `.t-body--s`) |
| Micro | `.t-micro` | Trade Gothic Cn18, Ersatz Barlow Condensed 400 | `--track-micro` (.05em) | Versalien | `--lh-micro` | `--step-micro` (14 px), `--step-button` (16 px, nur Buttons) |

Bold Condensed (BdCn20, Ersatz Barlow 600, `--weight-bold`, `.t-bold`) ist ein Schnitt, keine Rolle. Er darf in Subline, Body und Micro stehen, die Laufweite bleibt die der Rolle.

### Zuordnung

| Was im Shop | Rolle | Umsetzung |
|---|---|---|
| Seitentitel, Sektionstitel, Produktname, Hero | Headline | `.t-headline`, `--step-headline` oder `--step-hero` |
| Karten-, Block-, Drawer-, Warenkorb-Zeilentitel, Footer-Überschriften, Sortennamen in Kacheln | Headline klein | `.t-headline.t-headline--s` bzw. `--step-headline-s`, Laufweite immer `--track-display` |
| Claim unter der Headline ("For skin, soul and sisterhood."), kurze Einleitungen unter Titeln (Lead), Duftzeile, leerer Warenkorb | Subline | `.t-subline` |
| Preise, Zwischensumme, Summen, "ab 6,90 €" | Subline in Bold | `.t-subline.t-bold`, `--step-subline` + `--weight-bold` + `--track-subline` |
| Fließtext, FAQ-Antworten, Beschreibungen, Formularfelder, Navigation | Body | `.t-body`, `--step-body` |
| FAQ-Fragen, Artikelnamen in Listen, Formularbeschriftungen, Hervorhebungen | Body in Bold | `.t-body.t-bold` |
| Steuerhinweis, Grundpreis, Hinweise, Rechtszeilen, Einwilligungstext | Body klein | `.t-body.t-body--s` bzw. `--step-small` |
| Ankündigungsleiste, Datum, Kategorie, Badges, Zähler, "Schließen", "Entfernen" | Micro | `.t-micro` |
| Alle Buttons | Micro in Bold | `.button` (siehe unten), nie eigene Schrift, Größe oder Laufweite |

Grundpreis (`.unit-price`) steht bei einer Subline-Preiszeile in Body-Laufweite und Satzschreibung (`letter-spacing: var(--track-body); text-transform: none`), damit "63,60 €/kg" lesbar bleibt. Das steht seit Runde 3 direkt auf `.unit-price` in base.css.

Laufweite bei kleinem Body: `.t-body--s`, `.tax-note`, `.unit-price`, Einwilligungstext und Footer-Buttons setzen `--track-body` selbst. Sonst erben sie den Pixelwert des 18-px-Elternelements (0,36 px, also 0,024 em bei 15 px); Buttons hätten 0 em.

Einheiten in Versal-Rollen: Micro und Subline schreiben in Versalien, Einheiten bleiben trotzdem klein ("250 g", "6 x 6 x 4,5 cm", nicht "250 G"). Dafür die Einheit in `<span class="t-unit">` setzen (`text-transform: none`) oder die ganze Zeile in Body setzen.

Navigation und Footer-Überschriften: Laut Zuordnung ist Navigation Body. Kleine Versalzeilen (14 px) sind Micro und laufen mit `--track-micro` (.05em), nicht mit der Subline-Laufweite .1em.

### Größen-Ausnahmen in "Headline klein"

Zwei Stellen deckeln `--step-headline-s`, damit lange Sortennamen in schmale Spalten passen. Rolle, Schrift und Laufweite bleiben gleich: Warenkorb-Drawer-Zeilentitel `min(var(--step-headline-s), 26px)` (cart.css), Startseiten-Kachel bis 600 px `min(var(--step-headline-s), 7.4vw)` (home.css). Die PDP-Sortenchips (früher `min(--step-headline-s, 1.8vw)`, 17 px bei 600 und 15 px bei 360) stehen seit Runde 3 in Micro im Bold-Schnitt (`.pdp-scents__name`) und brauchen keine Ausnahme mehr.

Links im Fließtext (Versand im Steuerhinweis, Datenschutzerklärung, E-Mail-Adresse) bekommen in base.css eine Trefferfläche von 44 px, ohne die Zeile zu verschieben: `display: inline-block; padding: 14px 4px; margin: -14px -4px` auf `.tax-note a` und Links in `p` und `dd`.

## Ein Button (Runde 3)

Die CI zeigt keine Buttons. Die nächste CI-Vorlage ist die Plakatzeile auf S. 5 ("WEAT STUDIO / NEW YORK"): Trade Gothic Bold Condensed No. 20, Versalien, 50/1000. Dazu die Vorgabe der Kundin "Bold Condensed für Buttons". Entscheidung: **Der Button ist die Micro-Rolle im Bold-Schnitt.**

`.button` steht einmal in base.css: `--font-text`, `--weight-bold`, `--step-button` (16 px), `--lh-micro`, `--track-micro`, Versalien, Höhe 56 px (`.button--small` 44 px), keine Rundung. Hover: dunklere Fläche (Ink) und Unterstreichung, damit es auch auf Ink-Buttons sichtbar ist. Gleich auf Startseite, PDP, Drawer und Warenkorb.

Farbe kommt nur über Variablen, nie über eine zweite `background`-Regel:

- `--btn-bg` (Fläche, Standard Plum), `--btn-ink` (Schrift, Standard Weiß), `--btn-hover`, `--btn-hover-ink`, `--btn-line` (Rahmen der Outline-Variante).
- Am besten setzt die Sektion `--btn-bg` auf ihren Wrapper, zum Beispiel `.pdp--blue { --btn-bg: var(--navy); }`. Alle Buttons darin folgen.
- Modifier: `.button--pink` (Plum), `.button--blue` (Navy), `.button--grey` (Ink), `.button--outline` (Weiß, Rahmen und Schrift in `--btn-line`, Standard Plum), `.button--quiet` (Outline in Ink), `.button--block` (volle Breite).

Sortenpaare: Lollipop Plum, Marshmallow Navy, Coconut Ink. Weiße Schrift auf diesen Flächen hat 9,81 / 11,16 / 16,88 : 1.

## Kontrast: erlaubte Paare (Runde 3)

Gerechnet nach WCAG 2.1 für alle CI-Tokens (Skript `scratchpad/sprint3/global/contrast.mjs`). AA verlangt 4,5:1 für normalen Text, 3:1 für große Schrift (ab 24 px normal oder 18,7 px fett) und für Bedienelemente.

| Schrift auf Fläche | Kontrast | Erlaubt für |
|---|---|---|
| Ink auf Weiß | 16,88 | jeden Text |
| Ink auf Coconut | 14,29 | jeden Text |
| Weiß auf Navy | 11,16 | jeden Text, Buttons Marshmallow |
| Ink auf Coconut dunkel | 10,11 | jeden Text |
| Weiß auf Plum | 9,81 | jeden Text, Buttons Lollipop |
| Navy auf Coconut | 9,45 | jeden Text |
| Plum auf Coconut | 8,31 | jeden Text |
| Ink auf Sky | 7,13 | jeden Text |
| Ink auf Pink | 7,09 | jeden Text, kleiner Text auf Pink immer in Ink |
| Navy auf Coconut dunkel | 6,68 | jeden Text |
| Plum auf Coconut dunkel | 5,87 | jeden Text |
| Navy auf Sky | 4,71 | jeden Text (knapp), Marshmallow-Paar |
| Navy auf Pink | 4,69 | nicht verwenden: mischt zwei Sorten |
| Plum auf Sky | 4,14 | nicht verwenden: mischt zwei Sorten |
| Plum auf Pink | 4,12 | **nur große Schrift**: Headlines ab 24 px (daher `--step-headline-s` mindestens 26 px), Subline fett ab 18,7 px. Kein Body, kein Micro, keine Preise unter 24 px |
| Bill Grey auf Coconut | 3,20 | kein Text, nur Linien (`--line`) |
| Weiß auf Pink | 2,38 | **verboten** für Text und Buttons |
| Weiß auf Sky | 2,37 | **verboten** für Text und Buttons |
| Pink oder Sky auf Coconut | 2,01 | **verboten** für Text, nur Fläche |
| Weiß auf Coconut | 1,18 | **verboten** |

Coconut-Welt: Ink auf Coconut oder Coconut dunkel. Lollipop-Welt: Ink für kleinen Text, Plum für Headlines und Buttons. Marshmallow-Welt: Navy für alles, Ink geht ebenfalls. Fokusring: 3 px Plum (8,31 auf Coconut), auf Ink-Flächen Weiß, auf Plum-Flächen Pink.

## Schriften in password.liquid und gift_card.liquid (Runde 3)

Beide laden jetzt dieselbe 'Soap Text'-Regel wie theme.liquid, mit eigener Zeile `{%- assign text_font = 'barlow-condensed-latin' -%}`. Beim Tausch auf Trade Gothic die Zeile in allen drei Dateien ändern (theme.liquid, password.liquid, gift_card.liquid). Ein Test (global.test.mjs) prüft, dass alle drei denselben Wert haben. Die Wortmarke kommt dort wie im Header aus `logo-wortmarke.svg`. Das Token `--wordmark` und die Maske mit `wordmark.png` sind entfernt. Für das Organization-JSON-LD gibt es `logo-wortmarke.png` (600 px breit, transparent, aus der SVG gerendert).
