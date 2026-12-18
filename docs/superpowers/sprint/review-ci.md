# CI-Review: Shop gegen CI-Guide (Moodboard Harold Lazaro)

Stand: 02.11.2026, unabhängige Prüfung, keine Theme-Dateien geändert.
Quelle CI: ci.pdf, 13 Seiten, alle gelesen (S. 1 Cover, S. 2 bis 4 Logo, Varianten, Schutzzonen, S. 5 Schriften, S. 6 und 11 bis 13 "Die Welt", S. 7 bis 9 Packaging und Farben, S. 10 Feelgood-Set).
Screenshots (1440 Desktop, 390 mobil mit mobile:true, dsf 2): `/private/tmp/claude-501/-Users-manue-Documents-soapsisters/84d4c1cf-dbb3-4fce-b7f3-f2007a28ffe5/scratchpad/sprint/ci/s/` (home-*, lollipop-*, ente-rosa-*, drawer-*, cart-*, dazu zoom-duck.jpg und zoom-swirl.jpg). Kein horizontales Scrollen bei 1440 und 390.

## Was die CI vorgibt

- Farben (S. 9, S. 10): genau sechs Werte in drei Paaren. Coconut: Cool Gray 1C #EAEDE8 und Cool Gray 5C #CAC8C4. Lollipop: 237 C #E08FBC und 242 C #751F65. Marshmallow: 2985 C #21B5EA und 3025 C #1D3F51. Jede Sorte hat ihre helle Fläche und ihre dunkle Schriftfarbe.
- Die Markenwelt (S. 1, 6, 11, 12, 13) ist rosa: rosa 3D-Kugeln, rosa Wolke, rosa Swirl, Pink mit Plum als Akzent. Himmelblau taucht nur als Hintergrund und als Sortenfarbe auf.
- Schriften (S. 5): Headline Ostrich Sans, versal und offen gesperrt. Subline, Body und Mikrotypografie in Trade Gothic Cond.
- Logo (S. 3, S. 4): Wortmarke, Wortmarke + Claim ("TOGETHER IN CARE" klein darüber, "FOR SKIN, SOUL AND SISTERHOOD." klein darunter), Bildmarke, Wortmarke kompakt. Schutzzone X bei Wortmarke + Claim, 1/2 X bei Bildmarke und kompakter Wortmarke.
- Produkte (S. 10, S. 13): Ente und Schwamm gibt es nur in Rosa, Weiß und Blau. Die Ente trägt die kompakte Wortmarke in der dunklen Sortenfarbe.

## Abweichungen (geprüft)

### Wichtig

1. **Zwei Farbsysteme im selben Shop (home gegen pdp/cart).** Die Startseite nutzt eigene Pastelltöne, die in der CI nicht vorkommen: `#FBF8F6` (.home-shop, .home-howto, .home-reviews, .home-faq), `#FCE6EE` (.home-brand), Verläufe in .home-facts und .home-set, Töne in .home-tone--pink/blue/grey/mix (home.css Z. 4 bis 7, 33, 40, 71, 100, 153, 170, 178). PDP, Drawer und Warenkorb laufen auf den CI-Flächen #EAEDE8 und #CAC8C4. Wer von der Startseite auf die PDP wechselt, landet sichtbar in einem anderen Shop (home-d-1 gegen lollipop-d-0). CI S. 9: "Pantone: Cool Gray 1C ... #EAEDE8", "Pantone: 237 C ... #E08FBC" usw. sind die einzigen Flächenfarben.
   Fix: Startseite auf die Tokens aus base.css umstellen: Seitengrund `var(--bg)`, rosa Sektionen `var(--pink)` (oder höchstens eine Aufhellung davon, die als Token `--pink-soft` in base.css steht und überall gleich benutzt wird), Verläufe in .home-facts und .home-set durch Flächen ersetzen. Die Pastellverläufe nur im Bildmaterial (Bühnenfotos) lassen.

2. **Headline-Farbe wechselt je Seite.** Startseite: alle Display-Headlines Plum (.home-head__title). PDP-Sektionen ("WARUM MOUSSE", "WAS IN DER MOUSSE STECKT", "BEVOR DU BESTELLST", "DIE ANDEREN SORTEN") und Warenkorb ("DEIN WARENKORB", Drawer-Titel) in Ink #1D1D1B. CI S. 11 bis 13 zeigt Pink und Plum als Markenfarben; Ink ist laut S. 9 nur die Logofarbe auf Weiß.
   Fix: eine Regel für alle Seiten: Display-Headlines auf neutralem Grund Plum, auf Blau Navy, auf Coconut-Grau Ink. In pdp.css (.section-head__title in PDP-Sektionen), cart.css (.drawer__title, Seitentitel) Plum setzen.

3. **Sortenfarben auf der Startseite falsch gepaart.** In den Karten unter "UNSERE DÜFTE" stehen COCONUT und MARSHMALLOW in Plum (home.css Z. 49, `.home-card__title { color: var(--plum) }`, obwohl `--t-ink` je Ton gesetzt ist). Gleiches in der Tabelle "Welcher Duft passt zu dir?". CI S. 9: Marshmallow = 2985 C mit 3025 C #1D3F51, Coconut = Cool Gray 1C mit 5C. Die PDP macht es richtig ("MARSHMALLOW" in Navy unter "Die anderen Sorten").
   Fix: `.home-card__title { color: var(--t-ink, var(--plum)); }` und dieselbe Variable für die Sortennamen in der Vergleichstabelle.

4. **Blaue "So geht's"-Sektion auf rosa Produktseiten.** Auf /products/lollipop und /products/ente-rosa folgt nach dem rosa Kaufbereich eine vollflächige 2985-C-Sektion mit Navy-Schrift (lollipop-d-1, ente-rosa-d-0). Damit trägt die Lollipop-Seite die Marshmallow-Farbe. CI S. 9 und S. 10 ordnen jeder Sorte ihr eigenes Farbpaar zu.
   Fix: Hintergrund der So-geht's-Sektion an die Sorte der Seite koppeln (`--p-bg`/`--p-ink`, also Pink/Plum auf Lollipop und Rosa-Zubehör, Sky/Navy auf Marshmallow, Grau/Ink auf Coconut).

5. **Freisteller mit hellem Rand und Treppenkanten.** swirl-cut.webp auf Blau (zoom-swirl.jpg) und duck-pink-cut.webp in der PDP-Galerie (zoom-duck.jpg) zeigen einen weißen Saum und stufige Kanten. CI S. 11 zeigt den Swirl sauber freigestellt. Auf 2985 C fällt der Saum besonders auf.
   Fix: Freisteller neu maskieren (weiche Kante, Saum entfernen, Defringe), dann neu exportieren. Bis dahin den Swirl nicht auf Blau, sondern auf Weiß oder Rosa setzen. Geht an die Freisteller-Agenten.

6. **Gelbe Fremdobjekte im Hero-Bild.** Die Bühne (hero-stage-wide/tall) zeigt eine klassische gelbe Quietscheente, eine gelbe Schwamm-Scheibe und gelbe Kugeln (home-d-0, home-m-0). Gelb gibt es in der CI nicht, und die Ente gibt es laut S. 10 nur in Rosa, Weiß und Blau mit Logo. Das Bild zeigt damit ein Produkt, das man nicht kaufen kann.
   Fix: Gelbe Objekte im Bild durch die CI-Ente (rosa, weiß oder blau) und Kugeln in 237 C und 2985 C ersetzen. Die Kundin hat den Hero freigegeben, also das Bild tauschen und das Layout lassen. Vor neuer Bildgenerierung Storyboard freigeben lassen.

7. **Trade Gothic Cond wird nie geladen.** `--font-text` nennt 'Trade Gothic Cond' an erster Stelle, layout/theme.liquid lädt aber nur Ostrich Sans 900 und Barlow Condensed 400/500/600. Im Browser geladen: nur diese vier Schnitte. Alles außer Headlines läuft also auf Barlow Condensed. CI S. 5: "SUBLINE Trade Gothic Cond.", "BODY Trade Gothic Cond.", "MICRO-TYPOGRAPHIE Trade Gothic Cond.".
   Fix: Webfont-Lizenz für Trade Gothic Next Condensed (Linotype/Monotype) bei der Kundin klären und als woff2 einbinden. Bis dahin Barlow Condensed bewusst als Ersatz dokumentieren. Das ist eine Entscheidung der Kundin, kein Code-Fehler.

8. **Footer baut eine eigene Claim-Kombination.** Im Footer steht unter der Wortmarke mit etwa 8 px Abstand "TOGETHER IN CARE." in Ostrich Sans, Pink, mit Punkt (.footer__mark und .footer__claim). CI S. 3 und S. 4: Der Claim gehört klein in Trade Gothic über die Wortmarke, "FOR SKIN, SOUL AND SISTERHOOD." darunter, mit Schutzzone X. "TOGETHER IN CARE" steht in der CI immer ohne Punkt (S. 2, S. 5, S. 12).
   Fix: Entweder die freigegebene Lock-up-Datei "Wortmarke + Claim" als SVG nutzen oder Claim und Wortmarke trennen: Abstand mindestens X (Höhe der Wortmarke, bei 180 px Breite etwa 41 px) und den Punkt weglassen.

### Klein

9. **Pillenform nur im Hero.** Die Duft-Auswahl im Hero hat `border-radius: 999px` und mobil 24px (hero.css Z. 36, 104). Alle anderen Bedienelemente (Größen, Set-Tabs, Buttons, Karten, Mengenwähler) sind eckig. Der Bruch zwischen Hero und Rest ist auf mobil gut zu sehen (home-m-0).
   Fix: Hero-Chips eckig machen wie .home-set__tab, oder umgekehrt eine Radius-Regel in base.css festlegen. Die Kreise (Swatches, Schrittnummern) bleiben rund, sie zitieren die Blasen aus dem Logo.

10. **Ostrich Sans zu eng gesetzt.** Überall `letter-spacing: -.01em` (base.css Z. 50, 80, hero.css Z. 26, home.css Z. 26, pdp.css Z. 52). CI S. 5 zeigt "TOGETHER IN CARE" in Ostrich Sans deutlich offen gesperrt, ebenso Billboard S. 6.
    Fix: Display-Headlines auf etwa `letter-spacing: .02em` setzen, große Größen (über 100 px) auf .01em. Am besten als Token `--track-display` in base.css.

11. **FAQ zweimal anders gebaut.** Startseite: Akkordeon mit weißen Zeilen und Plus (home-d-3). PDP: offene Fragen mit großer fetter Barlow (lollipop-d-2). Kein CI-Verstoß im engen Sinn, aber es sieht aus wie zwei Shops.
    Fix: ein FAQ-Bauteil für beide Seiten.

12. **Coconut-Swatch kaum sichtbar.** Coconut erscheint als weißer Punkt mit dünnem Rand (#FFFFFF in .home-tone--grey `--t-dot`). CI S. 9: Coconut ist Cool Gray 1C und 5C.
    Fix: `--t-dot: var(--surface)` (#CAC8C4).

13. **Ente ohne Logo-Aufdruck.** CI S. 10 und S. 13 zeigen die Ente mit "SOAP SISTER" (Wortmarke kompakt) in der dunklen Sortenfarbe. Die Shop-Fotos zeigen eine Ente ohne Aufdruck. Ob die echte Ente einen Aufdruck hat, ist nicht geklärt.
    Fix: bei der Kundin nachfragen. Wenn ja, Fotos und Freisteller austauschen.

14. **Bildwelt "Die Welt" fehlt fast ganz.** CI S. 5, 12 und 13 setzen auf Menschen und Lifestyle (Bubblegum-Porträt, Gruppe in Rosa, Sofa). Im Shop gibt es nur Packshots auf Podesten. Der Über-uns-Block zeigt Tiegel statt Veronika, obwohl laut OS-Kontext ein Founder-Foto geplant ist.
    Fix: Platz für ein Founder-Foto im Über-uns-Block vorsehen, der erst erscheint, wenn ein Bild gesetzt ist. Lifestyle-Bilder im Stil von S. 12 einplanen, Storyboard vorher freigeben lassen.

## Was passt

- Header-Logo: Wortmarke in Ink auf #EAEDE8, 132 x 30 px, links 32 px Abstand, oben und unten etwa 19 px. Damit ist 1/2 X (S. 4) eingehalten.
- PDP, Drawer und Warenkorb nutzen genau die CI-Flächen #EAEDE8 und #CAC8C4 und Plum für die Hauptaktion.
- Die PDP färbt den Set-Bereich nach Sorte (Rosa bei Lollipop und Ente Rosa), die anderen Sorten stehen in ihrer eigenen Farbe (Marshmallow in Navy). So ordnet S. 10 das Feelgood-Set.
- Tonalität: du-Form, kurze Sätze, Satzanfänge groß. Ich habe keine erfundenen Belege gesehen. "200 von Hand beklebte Tiegel, Ladies Wiesn 2026" steht so im OS-Kontext.
- Packaging in den Fotos passt zu S. 7 und S. 8.

## Bitte an andere

- home (Startseite): Punkte 1, 2 (nur Prüfung), 3, 11, 12, 14.
- pdp: Punkte 2, 4, 11.
- cart: Punkt 2 (Drawer-Titel, Seitentitel).
- hero: Punkte 6 und 9 (Bild nur nach Storyboard-Freigabe).
- Freisteller, Fotos, Videos: Punkte 5, 6, 13, 14.
- Layout und Footer (wem base.css, footer und theme.liquid gehören): Punkte 7, 8, 10.
- Kundin fragen: Trade-Gothic-Lizenz (7), Ente mit Logo (13), Founder-Foto (14).
