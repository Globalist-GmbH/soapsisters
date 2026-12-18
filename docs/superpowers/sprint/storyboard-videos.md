# Storyboard Produktvideos SOAP SISTER

Stand: 2. November 2026. Rolle: Produktvideo-Agent. Status: **Entwurf zur Freigabe.** In dieser Runde wurde kein Video und kein Bild generiert. Erst nach Freigabe durch Manuel oder Fips wird generiert, Konzept für Konzept.

Alle Credit-Preise unten sind echte Angebote aus Artlist (Preisabfrage, keine Generierung), abgefragt am 2. November 2026 mit genau dem Prompt und den Einstellungen, die hier stehen. Kostenlose Generierungen sind auf dem Konto aktuell aufgebraucht (0 übrig). Der Preis hängt von Modell, Länge, Auflösung und Seitenverhältnis ab, nicht vom Prompttext.

---

## 1. Was wir aus dem ersten Loop gelernt haben (gemessen)

Ich habe den gespeicherten Roh-Clip `export/hero-loop-roh.mp4` (Kling 2.5 Turbo Pro, Start- gleich Endbild, 1924 x 1076, 24 fps, 5 s, H.264, 19 Mbit/s) mit opencv vermessen:

| Messung | Ergebnis |
|---|---|
| Skalierung jedes Frames gegen Frame 0 (ORB-Merkmale + Ähnlichkeitstransformation) | max. 0,10 % Abweichung (Frame 108) |
| Verschiebung gegen Frame 0 | max. 1,6 px |
| Skalierung gegen das Quellbild `wide-0.png` (Frames 0, 30, 60, 90, 120) | 0,9999 bis 1,0000 |
| Mittlere Pixeldifferenz im Randbereich (Hintergrund) | max. 1,55 von 255 |
| Raster 4 x 4, Verschiebung je Feld | max. 0,9 px, rechte Bildhälfte (Podeste) bewegt sich am meisten |
| Bereich rosa Podest (50 bis 70 % x, 55 bis 85 % y) | Differenz 3,34, das Podest "atmet" leicht |

**Ehrliche Einordnung:** Diese gespeicherte Datei zoomt nicht sichtbar. Sie ist fast, aber nicht ganz gelockt (Schwelle 1,5 px knapp gerissen). Der beobachtete Zoom stammt also entweder aus einem anderen Take oder die Tiegel-Overlays saßen aus einem anderen Grund daneben (etwa weil das Video 1,7881 und das Bild 1,7917 Seitenverhältnis hat und `object-fit: cover` beide leicht anders beschneidet, oder weil die Podestkanten sich um 1 bis 2 px verformen). Das Differenzbild zeigt feine Umrisse an den Podestkanten rechts. Für Overlays mit echten Tiegeln reicht "fast gelockt" nicht: 2 px Wackeln an einer Etikettenkante sieht man.

**Folge für alle Konzepte:**

1. Kein Clip zeigt einen Tiegel, den das Modell gerendert hat. Etiketten kommen immer aus den echten Dateien (`jar-cut-*.webp` oder echten Fotos), nie aus der KI.
2. Jeder Clip mit festen Overlays muss den Kamera-Check bestehen, sonst wird er nicht eingebaut.
3. Die sicherste Lösung für den Hero ist Bewegung, die das Foto gar nicht anfasst: CSS-Blasen über dem Standbild (Prototyp fertig, siehe Abschnitt 3).

### Kamera-Check (Werkzeug liegt bereit)

`/private/tmp/claude-501/-Users-manue-Documents-soapsisters/84d4c1cf-dbb3-4fce-b7f3-f2007a28ffe5/scratchpad/sprint/media/tools/camlock.py`

Aufruf mit dem venv aus dem Scratchpad (opencv 5.0.0 ist dort installiert, nicht im System-Python):

```
VENV=/private/tmp/claude-501/-Users-manue-Documents-soapsisters/84d4c1cf-dbb3-4fce-b7f3-f2007a28ffe5/scratchpad/venv/bin/python
$VENV -I camlock.py clip.mp4 ausgabeordner --roi 0.54,0.37,0.13,0.10
```

Prüft jeden Frame gegen Frame 0: Skalierung und Verschiebung über ORB-Merkmale, mittlere Differenz im Randstreifen (8 % Rand, reiner Hintergrund) und optional in Etiketten- oder Podestbereichen (`--roi x,y,b,h` als Anteile). Schreibt Frame 0, den Frame mit größter Abweichung und ein vierfach verstärktes Differenzbild.

**Abnahme:** Skalierung unter 0,3 %, Verschiebung unter 1,5 px, Randdifferenz unter 4, jede ROI unter 3. Daneben `vs_source.py` (gleicher Ordner), das Frame 0, Mitte und Ende gegen das Quellbild misst. Wer den Check nicht besteht, wird neu generiert (Budget je Konzept: zwei Takes) oder fällt auf die CSS-Variante zurück.

### Welche Artlist-Modelle Start- und Endbild können

Laut Modellkonfiguration in Artlist (abgefragt am 2. November 2026) haben diese Bild-zu-Video-Modelle ein Endbild-Feld:

| Modell | Endbild | Besonderheit | 5 s, 1080p, 16:9, ohne Ton |
|---|---|---|---|
| Kling v3 Pro (1080) - No Audio - I2V | ja | 3 bis 15 s frei wählbar, Ton abschaltbar | **500 Credits** |
| Kling 2.5 Turbo Pro I2V | ja | bisheriges Modell, hat gezoomt | 750 Credits |
| Veo 3.1 Fast - I2V - No Audio | ja | nur 4, 6, 8 s und 16:9 oder 9:16 | 750 Credits (6 s) |
| Omni 1.1 - Interpolation - 1080p | ja | reines Interpolationsmodell | 1.250 Credits |
| Luma Ray 3.2 Image to Video - 1080p - End Frame | ja | **eigener Loop-Schalter**, nahtlose Schleife | 2.225 Credits |
| Kling 4.0 - I2V - 1080p | ja, plus Zwischenbilder | 3 bis 30 s | nicht abgefragt |
| Seedance 2.5 - I2V - 1080p | ja | Entwurfsmodus 480p, später in 1080p rendern | 10.000 Credits (10 s, 9:16) |

Empfehlung für jeden Versuch mit gelockter Kamera: zuerst **Kling v3 Pro (1080) - No Audio** (günstigster Take, 500 Credits). Nur wenn der Loop-Stoß sichtbar ist, **Luma Ray 3.2 End Frame mit Loop** (2.225 Credits). Kein Prompt garantiert eine stehende Kamera, deshalb entscheidet der Kamera-Check, nicht das Gefühl.

---

## 2. Technik für alle Videos im Shop

- **Format:** H.264 in MP4 (läuft überall), optional zusätzlich WebM (VP9) als erste `<source>`. Artlist liefert bereits H.264. Lokal gibt es kein ffmpeg, aber macOS bringt `avconvert` mit. Testlauf mit dem Roh-Clip (5 s, H.264, 24 fps):
  - `Preset1920x1080`: 1,11 MB
  - `Preset1280x720`: 0,89 MB
  - `Preset960x540`: 0,63 MB
  Die Presets beschneiden auf 1072 bzw. 716 Zeilen, das ist für `object-fit: cover` egal. WebM kann ich lokal nicht erzeugen. Im Shop lädt man das Video in Shopify hoch (Dateien oder Produktmedien), Shopify kodiert selbst um und liefert mehrere Quellen.
- **Dateigröße (Ziele):** Hero-Loop Desktop höchstens 1,5 MB, Hero-Loop Handy (9:16, 720 x 1280) höchstens 1 MB, PDP-Clip 1:1 (1080) höchstens 1,2 MB, je Schritt-Clip höchstens 0,6 MB, Markenclip 9:16 10 s höchstens 3 MB. Kein Ton (Spur entfernen, `muted` reicht nicht für die Dateigröße).
- **Einbau:** im Theme über eine Section-Einstellung vom Typ `video`, Ausgabe mit `video_tag` (muted, loop, playsinline, ohne controls). Ist das Feld leer, rendert die Section nur das Standbild wie heute.
- **Posterbild:** immer das vorhandene Standbild (`video.preview_image` bzw. das Hero-Bild). Das Standbild bleibt das LCP-Element, das Video lädt erst danach (`preload="none"`, Start per JS nach `load`).
- **Reduzierte Bewegung:** bei `prefers-reduced-motion: reduce` wird das Video nicht gestartet und nicht geladen, man sieht nur das Standbild. Ebenso bei `navigator.connection.saveData`.
- **Anhalten:** Jede automatisch laufende Bewegung über 5 s bekommt einen Pause-Knopf (WCAG 2.2.2), 44 x 44 px, mit `aria-label` und `aria-pressed`. Außerhalb des Viewports und in versteckten Tabs pausiert die Animation (IntersectionObserver, `visibilitychange`).
- **Barrierefreiheit:** Videos sind dekorativ (`aria-hidden="true"`), die Bildbeschreibung bleibt am Standbild. Der "So geht's"-Clip ersetzt die Schritte nicht, die Schritte stehen weiter als Text in der Liste.

---

## 3. Die Konzepte

### V1 Hero-Bühne: Ambient-Loop

**Zweck und Platz:** Startseite `?seite=buehne`, Section `hero-stage`. Leichte Bewegung macht die Bühne lebendig, ohne vom Titel und vom Button "Sorte wählen" abzulenken.

**Variante A, empfohlen für morgen: CSS-Blasen über dem echten Foto (0 Credits).** Prototyp fertig:
`/private/tmp/claude-501/-Users-manue-Documents-soapsisters/84d4c1cf-dbb3-4fce-b7f3-f2007a28ffe5/scratchpad/sprint/media/bubbles-demo.html`

- 8 Blasen auf breiten Bildschirmen, 5 auf dem Handy. Sie steigen langsam auf (7 bis 13 s je Blase), pendeln seitlich und platzen oben mit einem kurzen Aufblähen.
- Die Blasen laufen in Bahnen zwischen den Tiegeln. Die Etikettenflächen (Bildprozent, breit: rosa 54 bis 67 % x / 37 bis 47 % y, weiß 66 bis 80 / 24 bis 35, blau 72 bis 85 / 50 bis 60) bleiben frei. Auf dem Handy bleiben die Blasen unter 40 % Bildhöhe, damit der überlappende Text oben lesbar bleibt.
- Die Ebene rechnet `object-fit: cover` mit `object-position: 72% 50%` über Container-Einheiten nach. Dadurch sitzen die Blasen auf jeder Breite an der gleichen Bildstelle. Dieselbe Technik würde auch echte Tiegel-Overlays über einem Video exakt platzieren.
- Nur `transform` und `opacity` werden animiert, kein Layout, kein Bild. Pause-Knopf rund 44 px unten rechts, Pause außerhalb des Viewports, bei reduzierter Bewegung ist die ganze Ebene aus.
- Geprüft bei 1440, 390 und 320 px: kein horizontales Scrollen (`scrollWidth` = Viewport-Breite).
- Screenshots: `.../scratchpad/sprint/media/bubbles-desk.png`, `bubbles-desk-b.png`, `bubbles-phone.png`, `bubbles-phone-b.png`, `bubbles-p320.png` (alle unter `/private/tmp/claude-501/-Users-manue-Documents-soapsisters/84d4c1cf-dbb3-4fce-b7f3-f2007a28ffe5/scratchpad/sprint/media/`).

**Variante B, später: generierter Loop der leeren Bühne plus echte Tiegel als Overlay.**

| | |
|---|---|
| Dauer | 5 s Loop |
| Format | 16:9 (Desktop) und 9:16 (Handy), getrennt generiert |
| Startbild = Endbild | Bühne ohne Tiegel (`wide-0.png` bzw. `tall-0.png` aus dem Hero-Ordner im Scratchpad) |
| Bewegung | nur Blasen, Podeste und Deko stehen still |
| Etiketten | echte `jar-cut-*.webp` als `<img>` über dem Video, positioniert wie die Blasen im Prototyp |
| Modell | Kling v3 Pro (1080) - No Audio - I2V |
| Kosten | 16:9: **500 Credits**, 9:16: **500 Credits**, mit zwei Takes je Format höchstens 2.000 Credits |
| Alternative bei sichtbarem Loop-Stoß | Luma Ray 3.2 Image to Video - 1080p - End Frame mit Loop: **2.225 Credits** je Format |
| Abnahme | Kamera-Check bestanden, ROI auf allen drei Podestoberseiten unter 3 |

Prompt (16:9, so bepreist):
> Locked-off tripod shot, the camera does not move, zoom or pan at all. Studio scene with three soft foam podiums in pink, cream and light blue on a pastel pink to blue gradient. Only the soap bubbles move: four to six clear iridescent bubbles drift slowly upward and gently wobble, one bubble softly pops. Podiums, small sponges and the rubber duck stay completely still. Soft even daylight, no flicker, no new objects, no text.

Ehrlich: Variante B bringt gegenüber A wenig mehr (die Blasen sind fast gleich), kostet Credits und braucht den Kamera-Check. Ich würde sie nur machen, wenn die Kundin echte Lichtreflexe oder einen weichen Schaum sehen will, den CSS nicht kann.

### V2 PDP: Textur-Clip je Sorte

**Zweck und Platz:** Produktseite Lollipop, Coconut, Marshmallow, als zweites Medium in der Galerie nach dem Tiegel-Foto. Er beantwortet die Frage, die ein Standbild nicht beantwortet: Wie fühlt sich Duschmousse an? Duschbrocken zeigt auf der Startseite gar kein Video (geprüft am 2. November 2026), hier können wir uns abheben.

| | |
|---|---|
| Dauer | 5 s, läuft als Schleife |
| Format | 1:1, 1080 x 1080 |
| Bild | Makro: Spatel hebt eine glänzende Spitze aus der Mousse, die Spitze kippt weich um, kleine Luftblasen glänzen |
| Etiketten | kein Tiegel, kein Etikett, kein Text im Bild. Die Sorte steht im Shop daneben. |
| Farbtreue | Startbild ist ein echtes Makrofoto der jeweiligen Mousse. **Fehlt noch** (siehe Platzhalter). Ohne echtes Foto wird die Farbe erfunden, das wäre irreführend. |
| Modell | Kling v3 Pro (1080) - No Audio - I2V |
| Kosten | je Sorte **500 Credits**, drei Sorten 1.500 Credits |

Prompt Lollipop (so bepreist; Coconut: "soft off-white whipped mousse with a faint warm grey tint", Marshmallow: "soft light blue whipped mousse", beide ebenfalls 500 Credits):
> Extreme macro close-up, locked-off camera. A soft pink whipped mousse surface fills the whole frame. A rounded spatula slowly lifts a glossy peak out of the mousse, the peak folds over softly and tiny air pockets catch the light. Even soft studio light, shallow depth of field, no container, no jar, no label, no text, no hands.

Einbau: als Produktmedium Video in Shopify (Kundin lädt hoch), die PDP-Galerie spielt es stumm in Schleife mit Posterbild. Keine Aussage über Hautgefühl oder Pflegewirkung im Begleittext.

### V3 "So geht's": drei kurze Schritte

**Zweck und Platz:** Section `how-to` (Anker `#so-gehts`) auf der Startseite und verlinkt von der PDP ("So geht's:"). Duschmousse ist für viele neu. Drei Bilder in Bewegung nehmen die Unsicherheit "Wie benutze ich das?", das ist der größte Hebel vor dem Kauf.

| Schritt | Text in der Liste (bestehend) | Bild | Dauer | Kosten |
|---|---|---|---|---|
| 1 Nehmen | aus dem Tiegel | Draufsicht, Spatel hebt eine Portion aus der Mousse, Oberfläche schließt sich | 4 s, 1:1 | **400 Credits** |
| 2 Aufschäumen | mit dem Netzschwamm | Netzschwamm mit Mousse, Wasser tropft, Schaum quillt über das Netz | 4 s, 1:1 | **400 Credits** |
| 3 Abspülen | mit Wasser | Schwamm wird aus dem Bild gehoben, Wasser spült den letzten Schaum weg, Blasen steigen | 4 s, 1:1 | **400 Credits** |

Summe 1.200 Credits, Modell Kling v3 Pro (1080) - No Audio - I2V. Keine Hände im Bild (KI-Hände sind die häufigste Fehlerquelle), kein Tiegelrand, kein Etikett. Die drei Clips laufen nacheinander in einem Rahmen oder nebeneinander als drei Kacheln, die Schrittnummer und das Verb stehen als echtes HTML darunter, nicht im Video.

Prompts (so bepreist):
> 1: Locked-off top-down close-up. A rounded wooden spatula dips into a soft pink whipped mousse that fills the frame and lifts out one airy dollop, the surface closes slowly behind it. No jar rim, no label, no text, no hands visible, soft daylight, calm pace.
>
> 2: Locked-off close-up on a pink mesh bath sponge on a pale grey tiled ledge. A dollop of pink mousse sits on the sponge. Water drips onto it and the mousse slowly turns into dense white-pink foam that swells over the mesh. No hands, no jar, no text, soft daylight, slow and calm.
>
> 3: Locked-off close-up. A pink mesh bath sponge full of dense foam is lifted out of frame, warm water runs over a pale grey tile and rinses the last foam away into soft round bubbles that drift up. No hands, no jar, no text, soft daylight, calm pace.

Startbild je Schritt: ein echtes Foto (Netzschwamm in Rosa liegt als `sponge-pink-cut.webp` vor, für Schritt 1 und 3 fehlen echte Fotos). Die vorhandenen `step-*.jpg` sind Mood-Renderings (Wolke, Swirl, Kugeln) und zeigen nicht die Anwendung, als Startbild taugen sie nicht.

### V4 Markenclip ohne Social Proof

**Zweck und Platz:** 9:16 für Instagram, TikTok und optional als Section "Über uns" oder als Abschluss der Startseite. Zeigt die Welt der Marke (Farben, Schaum, Ente, Schwamm) ohne Bewertungen, Zahlen oder Kundenstimmen.

| | |
|---|---|
| Dauer | 10 s |
| Format | 9:16, 1080 x 1920 |
| Ablauf | 1 Rosa Badeente treibt durch Blasen auf die Kamera zu. 2 Makro: Netzschwamm wird gedrückt, Schaum quillt heraus. 3 Drei Podeste in Rosa, Creme, Hellblau, Blasen steigen vorbei. 4 Zwei Sekunden leerer Pastellverlauf als Hintergrund für die Endkarte. |
| Etiketten und Logo | im Clip kein Logo, kein Tiegel, kein Text. Die Endkarte (Wortmarke `wordmark.png`, die drei echten Tiegel-Freisteller, ein Satz) wird nachträglich darübergelegt. Für Social macht das die Kundin oder wir in Canva. Im Shop geht es per HTML über dem letzten Frame. |
| Modell | Kling v3 Pro (1080) - No Audio - I2V |
| Kosten | **1.000 Credits** |
| Alternativen | Seedance 2.5 - I2V - 480p als Entwurf: **2.000 Credits** (1080p-Rendering des Entwurfs kostet extra, erst nach dem Entwurf abfragbar). Seedance 2.5 - I2V - 1080p direkt: **10.000 Credits**. Für diesen Zweck zu teuer. |

Prompt (so bepreist):
> Vertical brand clip, pastel pink and light blue studio, calm pace. Shot 1: a pink rubber duck floats through drifting soap bubbles toward the camera. Shot 2: macro of a pink mesh sponge being squeezed, thick foam swells out. Shot 3: three soft foam podiums in pink, cream and light blue, bubbles rise past them. Shot 4: the camera holds on an empty pastel gradient for two seconds. No people, no text, no logos, no jars, no labels.

Hinweis: Ente und Schwamm sind echte Zubehörprodukte. Wenn sie im Clip auftauchen, müssen Form und Farbe den echten Artikeln entsprechen (Startbild aus `duck-pink-cut.webp` bzw. `sponge-pink-cut.webp` aufbauen). Sonst sieht das Zubehör im Video anders aus als im Paket.

---

## 4. Reihenfolge und Budget

| Reihenfolge | Konzept | Warum zuerst | Credits (ein Take) | mit Reserve (zwei Takes) |
|---|---|---|---|---|
| 1 | V1 A CSS-Blasen | sofort einbaubar bis morgen 11 Uhr, kein Risiko für Etiketten, 0 Credits | 0 | 0 |
| 2 | V3 So geht's | größte Wirkung auf den Kauf, weil das Produkt neu ist | 1.200 | 2.400 |
| 3 | V2 Textur je Sorte | hilft bei der Sortenwahl auf der PDP, braucht echte Makrofotos | 1.500 | 3.000 |
| 4 | V1 B Bühnen-Loop | nur wenn A nicht reicht, nur mit bestandenem Kamera-Check | 1.000 | 2.000 |
| 5 | V4 Markenclip | Social und Marke, nach dem Launch | 1.000 | 2.000 |

Summe aller Videos mit einem Take: 4.700 Credits, mit Reserve 9.400 Credits. Den aktuellen Kontostand habe ich nicht abgefragt.

---

## 5. Platzhalter (rendern nichts, bis sie gefüllt sind)

- **Section-Einstellung `video` (Hero, How-to)**: leer. Leer heißt, die Section zeigt nur das Standbild wie heute.
- **Produktmedium Video je Sorte (PDP)**: leer, bis die Kundin den Clip in Shopify hochlädt.
- **Echte Makrofotos der Mousse je Sorte** (Lollipop, Coconut, Marshmallow): fehlen. Ohne sie wird V2 nicht generiert.
- **Echte Anwendungsfotos für V3 Schritt 1 und 3**: fehlen. Schritt 2 kann mit `sponge-pink-cut.webp` starten.
- Keine Bewertungen, Zahlen, Testergebnisse oder Hautversprechen in irgendeinem Clip oder Begleittext.

## 6. Bitte an andere Agenten

- **Hero-Agent (`sections/hero-stage.liquid`, Hero-CSS):** Die Blasen-Ebene aus dem Prototyp übernehmen. Picture und Blasen in einen gemeinsamen Wrapper `.hero-stage__art` legen, weil das Bild auf dem Handy `position: relative` mit negativem Rand ist und die Ebene sonst nicht deckungsgleich liegt. Dazu der Pause-Knopf mit Pause außerhalb des Viewports und eine Einstellung "Blasen zeigen" (checkbox, Standard an). Optional eine Einstellung vom Typ `video` für Variante B, die nur rendert, wenn sie gefüllt ist.
- **Startseiten-Agent (`sections/how-to.liquid`):** Platz für drei 1:1-Clips oder einen Clip je Schritt vorsehen (Blocks mit `video`-Einstellung, leer = Bild wie heute). Schrittnummer und Verb bleiben HTML.
- **PDP-Agent (`sections/main-product.liquid`, `pdp.js`):** Galerie muss Produktmedien vom Typ Video stumm, in Schleife und mit Poster abspielen können, Start erst bei Sichtbarkeit, aus bei reduzierter Bewegung.
- **CI-Agent:** Blasenfarben im Prototyp nutzen `--sky` und `--pink` als Schimmer am Rand, bitte gegen den CI-Guide prüfen.

## 7. Freigabe

Bitte freigeben, welche Konzepte generiert werden sollen (Empfehlung: V1 A einbauen, V3 generieren). Ohne Freigabe wird nichts generiert. Soll diese Entscheidung danach im Globalist OS festgehalten werden?
