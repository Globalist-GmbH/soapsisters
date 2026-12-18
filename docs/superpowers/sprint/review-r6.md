# Review Runde 6 (03.11.2026)

Rolle: Review CRO/UX und CI. Keine Theme-Datei geändert. Geprüft im echten Browser (Chrome headless über cdp.mjs) bei 390, 320 und 1440 px. Screenshots liegen in `/private/tmp/claude-501/-Users-manue-Documents-soapsisters/84d4c1cf-dbb3-4fce-b7f3-f2007a28ffe5/scratchpad/sprint6/review/`.

Testsuite: 266 von 266 grün (`node --test test/*.test.mjs`).
Horizontales Scrollen: keins auf Startseite, PDP Lollipop, Marshmallow, Ente Blau und /cart bei 320, 390 und 1440. Keine Konsolenfehler.

## Die vier Kundenentscheidungen, wörtlich geprüft

### 1. Kein Video
- Auf allen geprüften Seiten steht im DOM kein `<video>` und keine `.mp4`.
- Grep über sections, snippets, templates, layout und assets (JS/CSS): keine `.mp4`, kein `<video`.
- **Rest:** `snippets/pdp-gallery.liquid` (Zeile 75 bis 80) rendert weiterhin Shopify-Produktmedien vom Typ `video` und `external_video` mit `video_tag` und `external_video_tag`. In der Vorschau greift das nicht, im Live-Shop aber sofort, sobald jemand ein Video an ein Produkt hängt. Das widerspricht Entscheidung 1.
- "So fühlt es sich an" ist auf Startseite und PDP eine Bildfolge mit Überblendung, langsamer Bewegung, mitlaufenden Verben und einem Pause-Knopf (44 px, aria-pressed). Unter reduzierter Bewegung steht das erste Bild, der Knopf ist versteckt.

### 2. Hero
- Duftboxen und Lock-up über der H1 sind weg. Im Hero stehen nur Bild, H1, eine Subline, ein Button.
- Seifenblasen: 12 Ringe, alle 12 bewegen sich über 4 Sekunden deutlich (seitlich und nach oben, mit wechselnder Deckkraft). Bei 1440 über die ganze Bühne, am Handy über das Foto. Pause-Knopf hält alle Blasen sichtbar an (Positionen über 2 s gleich), aria-pressed wechselt auf true. Unter reduzierter Bewegung keine Blasen, kein Knopf. `pointer-events: none`.
- Die Ringe ziehen bei 1440 auch über die H1 (z. B. am "S" von STATT). Weil es dünne weiße Ringe sind, bleibt die Schrift lesbar.

### 3. Preisdarstellung in den Sortenkarten
- Pro Karte: Packshot, Name, Duftzeile, Zeilen "250 g | 15,90 € (63,60 € / kg)" und "75 g | 6,90 € (92,00 € / kg)", Steuerhinweis, "In den Warenkorb". Erfüllt, PAngV erfüllt.
- **Offen:** Manuel hat geschrieben "Ich will diese Preisvorstellung bei der Wahl des Produkts. Aber mit den anderen Produktbildern." Die Karten zeigen weiterhin `photo-packshot-<sorte>`. Die Runde hat die Packshots bewusst behalten. Nach Manuels Wortlaut sollen es andere Bilder sein. Welche, ist nicht klar (zum Beispiel `photo-set-<sorte>`, `photo-hand-<sorte>` oder `photo-texture-<sorte>`, alle vorhanden). Das muss Manuel beantworten, bevor die Runde als erledigt gilt.

### 4. Direkt zur Kasse
- Startseitenkarten: Button "Direkt zur Kasse" (Outline in der Kartenfarbe) unter jedem "In den Warenkorb". Link `/cart/101:1`, nach Wechsel auf 75 g `/cart/102:1`. Klick führt zur Vorschau-Kasse mit der richtigen Variante (geprüft mit Coconut: "1 x Duschmousse Coconut 250 g").
- PDP Lollipop: nach Wechsel auf 75 g zeigen Buy-Box und Sticky-Bar `/cart/102:1`. Klick ergibt "1 x Duschmousse Lollipop 75 g". Marshmallow 301 zu 302 ebenso. Ente Blau `/cart/503:1`.
- Ohne JS steht der Link der Standardvariante im HTML.
- `{{ form | payment_button }}` hängt an der Einstellung `show_payment_button`, Standard aus.
- **Lücken:** Kein "Direkt zur Kasse" unter "Set in den Warenkorb" (Startseite home-set und PDP pdp-set) und nicht in den Sortenkarten des leeren Warenkorbs (`main-cart.liquid`, Zeile 355 bis 389). Die Entscheidung sagt "unter jedem In den Warenkorb".
- **CRO-Risiko:** Der Permalink `/cart/<id>:1` geht mit genau diesem einen Artikel zur Kasse. Liegt schon etwas im Warenkorb, fehlt es an der Kasse. Wer erst das Set und dann über "Direkt zur Kasse" eine zweite Sorte kauft, bezahlt nur die zweite Sorte.

## Funnel am Handy und Desktop

- **Startseite** liest sich als eine ruhige Geschichte: Hero, Unsere Düfte, So fühlt es sich an, Feelgood-Set, Rosa Weiß und Blau, Soapsister, Bevor du bestellst, Neue Düfte zuerst. Eine Farbe pro Karte, Buttons alle 56 px, ein Button-Stil nach typography.md.
- Bei 320 px bricht die Subline auf drei Zeilen um, der Button "Sorten entdecken" rutscht knapp unter den ersten Bildschirm.
- Der leere Kreis vor "Duftet nach ..." in den Karten sieht aus wie ein nicht gewählter Radio-Button, direkt über den wählbaren Größenzeilen.
- Bei 1440 stehen die drei Verben von #so-gehts genau an der Unterkante des Bildschirms.
- **PDP:** Buy-Box klar, Größenzeilen wie auf der Startseite. Der Preis steht zweimal (Preisblock und gewählte Zeile). Rechtlich korrekt, nur doppelt. Die Sticky-Bar hat "Direkt zur Kasse" erst ab 601 px.
- Marshmallow und Coconut haben in der Bildfolge nur zwei verschiedene Bilder, Abspülen zeigt wieder das Handfoto. Ein eigenes Abspül-Foto braucht ein Storyboard, das Manuel freigibt.
- **Drawer:** ruhig. Artikel mit Grundpreis, Set-Ergänzung mit Steuerhinweis, Zwischensumme, ein Button "Zur Kasse". Gut.
- **/cart:** Am Handy stehen Zwischensumme und "Zur Kasse" zweimal untereinander (in der Liste und in der Übersicht).

## Befunde

| Schwere | Bereich | Befund | Vorschlag |
|---|---|---|---|
| wichtig | home | Manuel will "die anderen Produktbilder" in den Sortenkarten, die Karten zeigen noch die Packshots | Manuel fragen, welche Bilder gemeint sind, dann `photo_handles` und Bildquelle in home-shop.liquid umstellen |
| wichtig | pdp | pdp-gallery.liquid rendert Produktvideos aus Shopify (video_tag, external_video_tag) | Video-Medien in der Schleife überspringen, `.pdp-stage__video` entfernen, Test ergänzen |
| wichtig | pdp | Direkt zur Kasse über Permalink lässt den vorhandenen Warenkorb an der Kasse weg | Bei Warenkorb mit Inhalt per JS hinzufügen und auf /checkout leiten, ohne JS Permalink lassen; Manuel informieren |
| wichtig | home | Kein Direkt zur Kasse unter "Set in den Warenkorb" (home-set, pdp-set) und in den Karten des leeren Warenkorbs | Permalink mit drei Varianten `/cart/a:1,b:1,c:1` beim Set, gleichen Button in main-cart-Karten |
| klein | hero | Bei 320 px liegt der Button unter dem ersten Bildschirm | Subline am Handy kürzen, nur nach Freigabe durch Manuel |
| klein | hero | Blasen ziehen über die H1 | Optional die Blasen im Bereich der H1 ausblenden oder dort kleiner machen |
| klein | home | Leerer Kreis vor der Duftzeile wirkt wie ein Radio-Button | Gefüllten Farbpunkt nehmen oder Kreis weglassen |
| klein | home | #so-gehts bei 1440: Verben an der Bildschirmunterkante | Bildrahmen etwas niedriger setzen |
| klein | pdp | Preis steht doppelt (Preisblock und Größenzeile) | Preisblock ausblenden, wenn Größenzeilen da sind, Steuerhinweis bleibt |
| klein | pdp | Bildfolge Blau und Weiß hat nur zwei Bilder | Abspül-Foto je Farbe, Storyboard zuerst Manuel vorlegen |
| klein | pdp | Fixture `preview/test/fixtures/pdp-r5-film.json` mit mp4-Bezug ist verwaist | Löschen |
| klein | cart | /cart am Handy: Zwischensumme und Zur Kasse doppelt | Einen der beiden Blöcke am Handy ausblenden |

## Für Manuel

1. Welche Produktbilder sollen in die Sortenkarten?
2. Soll "Direkt zur Kasse" den vorhandenen Warenkorb mitnehmen?
3. Sollen die Entscheidungen vom 03.11.2026 (kein Video, Hero ohne Duftboxen und Lock-up, Seifenblasen, Preiszeilen, Direkt zur Kasse) im Globalist OS festgehalten werden? Bisher steht dort nichts davon.
