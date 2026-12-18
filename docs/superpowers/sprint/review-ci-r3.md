# CI-Review Runde 3: Shop streng gegen den CI-Guide

Stand: 02.11.2026, unabhängige Prüfung. Ich habe keine Theme-Datei geändert. Den geteilten Warenkorb der Vorschau habe ich nach dem Test wieder auf den Ausgangsstand gesetzt (leer).
Quelle CI: ci.pdf (S. 4 Logo und Schutzzonen, S. 5 Schriften, S. 9 und 10 Sorten und Farben, S. 12 und 13 Welt), dazu typography.md, facts.md, ci-images.md und die Kundenentscheidungen 1 bis 5 aus dem Sprint-Auftrag.
Geprüft: /?seite=buehne, /products/lollipop, /products/coconut, /products/marshmallow, /products/ente-blau, Drawer leer und gefüllt, /cart leer und gefüllt. Jeweils 1440 und 390 (mobile:true), Querscrollen zusätzlich bei 320.
Belege: `/private/tmp/claude-501/-Users-manue-Documents-soapsisters/84d4c1cf-dbb3-4fce-b7f3-f2007a28ffe5/scratchpad/sprint3/ci/`
- audit.json: alle sichtbaren Texte mit Schrift, Gewicht, Schreibweise, Laufweite, Größe, Farbe, Hintergrund, Kontrast und Rolle, dazu alle Farben, Bilder, Videos und Logos je Seite
- Skripte: audit.mjs, sum.mjs, fl.mjs, filled.mjs, ov.mjs, gl2.mjs, w320.mjs
- Screenshots: `<seite>-<breite>-full.jpg` und Abschnitte `<seite>-<breite>_sNN.jpg`, drawer-*.jpg, drawer-filled-*.jpg, cart-filled-*.jpg, zoom-umlaut.jpg, glyph.jpg

Tests: `node --test test/*.test.mjs` läuft grün, 233 von 233 (nicht von mir geändert).

## Messergebnis in Zahlen

- **Farben:** Alle berechneten Werte für Textfarbe, Hintergrund, Rahmen, Schatten und SVG-Füllung liegen auf allen Seiten und bei beiden Breiten in der CI-Palette. Die einzige Ausnahme ist wie bisher `.drawer-backdrop` (Ink mit 45 % Deckkraft als Abdunklung). Es gibt keinen Verlauf in der UI. Pastell und Verläufe kommen nur in Fotos vor.
- **Kontrast:** Kein Text liegt unter WCAG AA. Die einzigen Treffer sind die dekorativen Pluszeichen in Pink auf Weiß (2,38:1, `.home-set__plus`) und in Sky auf Weiß im Drawer. Beide sind kein Text und stehen so auf CI S. 10.
- **Querscrollen:** 0 px bei 1440, 390 und 320 auf allen geprüften Seiten.
- **Geladene Schriften:** Ostrich Sans 900 und 'Soap Text' (Barlow Condensed 400 und 600). Trade Gothic ist bewusst noch nicht geladen (Lizenz offen).
- **Rollen:** Pro Seite gehören 85 bis 95 % aller Textknoten exakt zu einer CI-Rolle: Headline (Ostrich 900, versal, 0,055 em), Subline (versal, 0,1 em), Body (0,02 em) oder Micro (versal, 0,05 em). Die Ausnahmen stehen unten bei den Befunden 6 bis 9.
- **Claim:** "TOGETHER IN CARE" und "FOR SKIN, SOUL AND SISTERHOOD." sind auf allen Seiten gleich geschrieben, ohne Punkt hinter TOGETHER IN CARE.
- **Sonderzeichen:** Kein Gedankenstrich (U+2014) und kein Halbgeviertstrich (U+2013) im gerenderten HTML.
- **Kundenentscheidungen:**
  - "10 %" kommt 0-mal vor (Entscheidung 3 erfüllt).
  - "96 %" kommt 0-mal vor. In home-facts.liquid steht es nur als Kommentar (Entscheidung 4 erfüllt).
  - "Mit Aloe Vera und Mandelöl" steht im Hero und auf jeder Sorten-PDP, "Abgefüllt in Franken" ebenfalls, der Fluff-Tipp auf Bühne und PDP.
- **Videos (Entscheidung 2):** Die drei How-to-Clips laufen auf der Bühne und auf /products/lollipop mit muted, loop, playsinline, Poster, `preload="none"` und `aria-hidden`. Ohne Sichtkontakt bleiben sie pausiert, und jeder Clip hat einen Pause-Knopf mit 44 x 44 px. Coconut, Marshmallow und Ente Blau zeigen stattdessen die Stills ihrer Sorte (photo-texture-*, photo-hand-*, ci-cut-sponge-*). Es läuft kein rosa Clip auf einer fremden Sorte.
- **Personenbilder (Entscheidung 1):** ci-together steht auf der Bühne als Vollbild-Band neben "TOGETHER IN CARE" und auf der Lollipop-PDP im Story-Block. Beide Male gibt es keinen Gründerinnen-Text in der Sektion, und der Alt-Text ist neutral. Das Porträt (ci-portrait) ist nirgends eingebunden. Neben "gegründet von Veronika Löwen" stehen nur der Mousse-Swirl und das Billboard.

## Neue Abweichungen

### Kritisch

1. **Ostrich Sans hat keine Umlaute. Jedes Ä, Ö und Ü in einer Headline kommt aus einer Ersatzschrift.**
   - Gemessen: Das gebündelte `ostrich-sans-latin-900-normal.woff2` hat keine Glyphen für Ä, Ö, Ü, É und € (gl2.mjs, glyph.jpg). Das ß ist nur deshalb unauffällig, weil die Versalien es in "SS" umwandeln.
   - Folge: Der Browser setzt diese Zeichen in `Arial Narrow` (Fallback in `--font-display`). Auf dem iPhone fehlt Arial Narrow, dann springt er auf die System-Sans.
   - Sichtbar in "UNSERE DÜFTE", "NEUE DÜFTE ZUERST", "AUFSCHÄUMEN", "ABSPÜLEN" (auf allen fünf geprüften Seiten), "ÜBERSICHT" im Warenkorb und "ALS FEELGOOD-SET IN WEISS" (dort nur das S).
   - In zoom-umlaut.jpg sieht man es deutlich: Das Ä ist breiter, höher und anders gezeichnet als die Buchstaben daneben. Die Kundin sieht das morgen auf dem Phone in fast jeder Sektion.
   - CI S. 5: "HEADLINE Ostrich Sans". Eine zweite Schrift mitten im Wort ist ein Bruch der Headline-Rolle.
   - Fix (Font-Owner bzw. global): Eine abgeleitete Datei bauen, in der Ä, Ö, Ü (und É) aus den Ostrich-Glyphen A, O, U plus zwei Punkten aus dem Ostrich-Punkt zusammengesetzt sind, zum Beispiel mit fontTools.
     - Die OFL erlaubt das. Weil "Ostrich Sans" ein Reserved Font Name ist, braucht die Ableitung einen eigenen Namen, zum Beispiel "Soap Display", der in `--font-display` vor 'Ostrich Sans' steht. Die OFL-Datei bleibt dabei.
     - Bis dahin kann man notfalls die betroffenen Headlines ohne Umlaut formulieren ("Unsere Sorten", "Schaum machen"). Das ist aber nur eine Notlösung.
     - Parallel Harold Lazaro fragen, ob er eine OstrichSans-Heavy mit deutschen Umlauten hat. Das PDF bettet nur die benutzten Glyphen ein.

### Wichtig

2. **Der Claim steht im Über-uns-Block als Ostrich-Headline** (Bühne, `shopify-section-brand`, home-brand.liquid). Dort steht "FOR SKIN, SOUL AND SISTERHOOD." als 106-px-Headline in Ostrich und Plum (buehne-1440_s05.jpg, buehne-390_s04.jpg). Überall sonst im Shop ist der Satz Subline (Hero, Story-Block, Footer-Lock-up).
   CI S. 5: Der Satz ist genau das Muster für die Rolle "SUBLINE Trade Gothic Cond.", versal, gesperrt. CI S. 4 und S. 6: Im Lock-up steht er klein unter der Wortmarke.
   Fix: Die Headline des Blocks neutral halten (zum Beispiel "Über uns" oder "Soapsister") und den Claim darunter als `.t-subline` setzen, oder den Block nur mit `.t-subline` für den Claim und `.t-micro` "Über uns" bauen.
3. **Der Produktname wird getrennt: "MARSH-MALLOW"** (/products/marshmallow bei 1440, marshmallow-1440_s00.jpg). Die Headline mit 106 px passt nicht in die rechte Spalte, und `hyphens: auto` trennt den Sortennamen. Bei 390 steht der Name in einer Zeile. Einen Sortennamen trennt die CI nie (S. 8 bis 10 zeigen MARSHMALLOW immer ganz).
   Fix (pdp): Für den Produktnamen auf der PDP `hyphens: manual` setzen und die Größe so begrenzen, dass das längste Wort passt. Zum Beispiel `font-size: min(var(--step-headline), 9cqi)` mit Container-Query auf der Infospalte, oder für diesen Titel `--step-headline-s` bis `--step-headline` per clamp auf die Spaltenbreite.
4. **Drawer bei 1440: Zeilentitel und Preis überlappen** (cart-drawer, drawer-filled-1440.jpg). "DUSCHMOUSSE MARSHMALLOW" (Ostrich, 34,6 px) läuft 38 px in "15,90 €" hinein (ov.mjs: Titel endet bei 1326 px, Preis beginnt bei 1288 px). Bei 1024 und 390 passt es, weil der Titel dort 26 px hat.
   Fix (cart): `.cart-line__name` im Drawer immer `--step-headline-s` mit max 26 px, oder Titel und Preis als Grid mit `minmax(0,1fr) auto` und Umbruch im Titel.
5. **Ente mit und ohne Aufdruck** (alter Befund 10 und 13, weiter offen).
   - Mit "SOAP SISTER" auf der Ente: Bühne-Set (cut-duck-pink-logo) und Hero.
   - Ohne Aufdruck: Ente-Blau-Galerie, alle Set-Fotos auf den PDPs, das Upsell im Drawer und im Warenkorb sowie photo-tub.

   Auf /products/ente-blau trägt keine Ente einen Aufdruck (ente-blau-1440_s00.jpg). CI S. 10, S. 13 und das Entenblatt zeigen "Colour: Logo" je Ente.
   Fix: Die Frage an die Kundin, ob die echte Ente bedruckt ist, bleibt der Blocker. Danach eine Variante überall verwenden. Bis dahin auf der Bühne die Ente ohne Logo zeigen, damit die Bühne kein Produkt verspricht, das die PDP nicht zeigt.

### Klein

6. **Set-Tabs auf der Bühne sind Buttons außerhalb der Button-Regel** (`.home-set__tab`, Bühne). Die Tabs "Lollipop", "Coconut" und "Marshmallow" stehen in Barlow 600, in Satzschreibung und mit 0 em Laufweite (buehne-1440_s01.jpg unten). Alle anderen Buttons im Shop sind Micro Bold (versal, 0,05 em), so steht es in typography.md im Abschnitt "Ein Button".
   Fix (home): `text-transform: uppercase; letter-spacing: var(--track-micro); font-size: var(--step-button);` oder die `.button`-Klasse mit `.button--outline` verwenden.
7. **Steuerhinweis in zwei Schreibweisen.** Auf Karten, PDP und Set steht "inkl. MwSt., zzgl. Versand" in Satzschreibung als Body klein. Im Drawer-Fuß, in der Warenkorb-Übersicht und in der mobilen Warenkorb-Leiste steht "INKL. MWST., ZZGL. VERSAND" als Micro (drawer-filled-*.jpg, cart-filled-*.jpg). Damit wird auch die Abkürzung "MwSt." zu "MWST.".
   Fix (cart): Den Steuerhinweis überall als Body klein setzen, wie im Snippet tax-note auf den anderen Seiten.
8. **Navigation und Footer-Überschriften mischen zwei Rollen.** Die Nav-Links im Header ("SORTEN", "SO GEHT'S", "WARENKORB (0)", "MENÜ") und die Footer-Überschriften ("SHOP", "RECHTLICHES", "KONTAKT") haben 14 px, versal und 0,1 em. Das ist Micro-Größe mit Subline-Laufweite. typography.md ordnet Navigation dem Body zu und Kleintext in Versalien der Micro-Rolle (0,05 em).
   Fix (cart als Header- und Footer-Owner): `letter-spacing: var(--track-micro)` oder `.t-micro`, alternativ die Navigation als Body. Wenn das Team bei 0,1 em bleiben will, gehört das als Ausnahme in typography.md (CI S. 5 setzt "TOGETHER IN CARE" bei 12 pt ebenfalls mit 100/1000).
9. **Kleinere Abweichungen von den Größen-Tokens und Laufweiten.**
   - (a) `.pdp-scents__note` 13 px (12 px mobil) und `.pdp-sticky__unit` sowie `.pdp-bundle__price .unit-price` mit 13 px liegen unter `--step-micro` (14 px) bzw. `--step-small` (15 px).
   - (b) `.pdp-scents__name` steht mobil in Ostrich mit 17 px (320: 15 px). Laut typography.md beginnt `--step-headline-s` erst bei 26 px.
   - (c) Kleiner Body (15 px) erbt die Laufweite des 18-px-Elternteils in Pixeln und landet bei 0,024 em statt 0,02 em: Steuerhinweis, Grundpreis, Consent-Text. Das sieht man nicht, ist aber nicht exakt. Fix: `letter-spacing: var(--track-body)` direkt auf `.t-body--s`, `.tax-note` und `.unit-price`.
   - (d) Der Button "Cookie-Einstellungen" im Footer hat 0 em statt 0,02 em, weil Buttons die Laufweite nicht erben.
10. **Die Newsletter-Headline ist doppelt so groß wie der Hero.** "NEUE DÜFTE ZUERST" nutzt `--step-hero` und rendert bei 1440 mit 230 px. Der Hero-Titel selbst hat 106,6 px. Damit ist die größte Schrift im Shop eine Newsletter-Zeile (buehne-1440_s06.jpg). Die CI kennt eine Headline-Größe pro Ebene (S. 5, Verhältnis 6,5 : 2,2 : 1).
    Fix (base.css `.signup__title`): `--step-headline` statt `--step-hero`.
11. **Story-Bild auf Marshmallow und Ente Blau ist rosa.** Der Story-Block zeigt ci-billboard-blank: eine rosa Plakatwand mit rosa Wolke neben der Sky-Fläche (marshmallow-1440_s02/_s03.jpg). Das CI-Billboard gehört zur Markenwelt, aber auf der blauen Seite ist es das einzige große rosa Element.
    Fix (pdp): Für Marshmallow `ci-jar-marshmallow-1400.webp` nehmen, analog zu Coconut mit ci-jar-coconut, und das Billboard auf der Bühne lassen.
12. **Leerer Warenkorb mit eigener Kartenoptik.** Auf /cart leer stehen die alten Freisteller `jar-cut-*.webp`, groß und randlos auf der Sortenfläche, mit Größen als gestapelte Zeilen. Die Bühne nutzt für dieselben drei Sorten Packshots auf Podest und Größen-Kacheln nebeneinander (cart-1440_s00.jpg gegen buehne-1440_s01.jpg). Die Farben stimmen, aber es sind zwei Bauteile für dieselbe Sache.
    Fix (cart): dieselbe Karte wie auf der Bühne (home-card) rendern oder mindestens photo-packshot-*-800.webp verwenden.
13. **Einheiten in Versalien.** Die Micro-Rolle macht aus Einheiten Großbuchstaben: "250 G ODER 75 G", "250 G" in der Drawer- und Warenkorbzeile, "GRÖSSE 6 X 6 X 4,5 CM". Das Einheitenzeichen für Gramm ist "g", und für "250 G" ist das bei einer Mengenangabe unsauber.
    Fix: Einheiten in einem `<span style="text-transform:none">` oder in der Body-Rolle setzen.
14. **Fluff-Tipp in zwei Schreibweisen.** Auf der PDP steht "FÜR DEN EXTRA-FLUFF MIT DEM SCHWAMM AUFSCHÄUMEN", auf der Bühne "Für den extra Fluff schäumst du sie ...". Die freigegebene Etikett-Formulierung (CI S. 9) lautet "Für den extra Fluff mit dem Schwamm aufschäumen".
    Fix (pdp): "Extra-Fluff" auf "extra Fluff" ändern.

## Die offenen Befunde aus Runde 2

| Nr. | Befund | Stand | Nachweis |
|---|---|---|---|
| 1 | PDP-FAQ-Headline nicht in Ostrich | erledigt | "BEVOR DU BESTELLST" in Ostrich 900, versal, 0,055 em, in der Sortenfarbe (lollipop-1440_s03.jpg) |
| 2 | Coconut-PDP in Lollipop-Farbe | erledigt | Auf /products/coconut sind Titel, Sorte, Rahmen, Häkchen und Buttons in Ink. Plum kommt nur noch in der Lollipop-Kachel der Sortenwahl und der Karte "andere Sorten" vor (fl.mjs) |
| 3 | Kaufbuttons auf Marshmallow und Coconut in Plum | erledigt | Marshmallow und Ente Blau Navy, Coconut Ink |
| 4 | So-geht's-Fotos zeigen Lollipop auf jeder Sorte | erledigt | Coconut und Marshmallow zeigen eigene Stills, der Story-Block auf Coconut ci-jar-coconut. Rest: Billboard auf Marshmallow, neu Befund 11 |
| 5 | Porträt neben "Gegründet von Veronika Löwen" | erledigt | Kein Porträt im Shop, der Über-uns-Block zeigt Swirl und Billboard. Neu: der Claim als Headline, Befund 2 |
| 6 | Zwei FAQ-Bauteile | erledigt | Bühne und PDP zeigen dasselbe Akkordeon, Headline Ostrich, Fragen Body Bold |
| 7 | "Statement"-Rolle | erledigt | Keine Satzschreibung über 18 px mehr gemessen. Lead und leerer Warenkorb sind Subline, "ab 6,90 €" ist Subline Bold |
| 8 | Buttons je Seite anders | fast erledigt | Alle `.button` sind Micro Bold. Rest: Set-Tabs (Befund 6) und Cookie-Button (Befund 9d) |
| 9 | Schutzzone Lock-up im Footer | erledigt | Lock-up 346 x 96 px mit 63 px links und 80 px oben, mobil 286 x 80 px, zentriert mit 52 px. Die Wortmarke ist rund 0,6 der Lock-up-Höhe, damit ist X frei. Header: 1/2 X oben und unten (19 px bei 29 px Höhe) |
| 10 | Ente mit und ohne Aufdruck | offen | Befund 5, wartet auf die Kundin |
| 11 | pages.css alte Laufweite | erledigt | `.page__title` und `.page__subtitle` nutzen `--track-display` und `--lh-display` |
| 12 | Leerer Warenkorb in zwei Schriften | erledigt | Drawer und /cart setzen "NOCH NICHTS DRIN ..." beide als Subline in Plum |
| 13 | Coconut-Karte in zwei Flächen | erledigt | Bühne und leerer Warenkorb nutzen #CAC8C4 |
| 14 | "Zusammen" einmal versal, einmal nicht | erledigt | "ZUSAMMEN 26,70 €" auf Bühne und PDP versal |

## Was jetzt passt

- **Sortenpaare auf jedem Element:** Lollipop Pink mit Plum, Marshmallow (und Ente Blau) Sky mit Navy, Coconut Coconut-dunkel mit Ink. Das gilt für Titel, Sortenzeile, Bullet-Punkte, Größen-Kacheln, Badges, Set-Kasten, So geht's, Story-Block, FAQ und Buttons. Fremde Sortenfarben stehen nur in den Kacheln und Karten der jeweils anderen Sorte und tragen dort ihr eigenes Paar (fl.mjs).
- **Kleiner Text auf Pink und Sky** steht in Ink bzw. Navy, nie in Weiß.
- **Logos:**
  - Header-Wortmarke als SVG mit 132 x 29 px, Schutzzone 1/2 X eingehalten (CI S. 4).
  - Footer-Lock-up als freigegebene SVG mit Schutzzone X.
  - Im Lock-up und auf dem Billboard ist der Claim nicht umgebaut.
- **Hero:** Er folgt dem Satzspiegel von CI S. 5: "TOGETHER IN CARE" als Micro, Headline in Ostrich, Claim als Subline, Body darunter. Die Faktenzeile "MIT ALOE VERA UND MANDELÖL | ABGEFÜLLT IN FRANKEN" ist Micro Bold.
- **Bildwelt:** Packshots auf Schaumpodesten in der Sortenfarbe, Texturen, Hand-Stills je Sorte und die CI-Moodbilder (Billboard, Together, Swirl) ergeben eine Welt. Es gibt keine gelben Fremdobjekte mehr.
- **Eine Optik über alle Seiten:** Seitengrund Coconut, Karten Weiß, Akkordeon und FAQ gleich, Buttons gleich hoch (56 px, mobil 44 px) und eckig.
- **Keine Belege erfunden:** keine Sterne, kein Rabatt, keine 96 %. Die Preise sind Vorschau-Platzhalter, nichts nennt sie final.

## Bitte an andere

- **Font bzw. global (base.css, theme.liquid):** Befund 1 (abgeleitete Display-Schrift mit Umlauten unter eigenem Namen, OFL beachten), Befund 9c, Befund 10.
- **home (home-brand.liquid, home-set):** Befund 2, Befund 6, Befund 14 (Bühnen-Text ist schon nah dran).
- **pdp:** Befund 3, Befund 9a und 9b, Befund 11, Befund 14.
- **cart (Drawer, Warenkorb, Header, Footer):** Befund 4, Befund 7, Befund 8, Befund 9d, Befund 12, Befund 13.
- **Kundin bzw. Harold Lazaro fragen:**
  - Ist die echte Ente bedruckt (Befund 5)?
  - Gibt es OstrichSans-Heavy mit Umlauten (Befund 1)?
  - Trade-Gothic-WOFF2 samt Web-Lizenz (alt).
  - Gilt 250 g (facts.md) oder 250 ml (Etikett-Entwurf CI S. 9 und Mails)?
  - Komma im Claim: Das Lock-up auf CI S. 4 schreibt "FOR SKIN, SOUL, AND SISTERHOOD.", S. 5 und S. 6 schreiben "FOR SKIN, SOUL AND SISTERHOOD". Der Shop folgt S. 5 und S. 6, das sollte der Designer bestätigen.
