# Video-Manifest SOAP SISTER

Stand: 2. November 2026, Produktvideo-Agent. Konzept V3 "So geht's" (drei 4-s-Clips, 1:1), freigegeben von Manuel mit 1.200 Credits. Generiert wurde genau einmal je Schritt, keine Retakes.

## Kurzfassung

| Schritt | Datei im Theme | Status |
|---|---|---|
| 1 Nehmen | (noch nicht im Theme, Kandidat im Scratchpad) | Kamera-Check knapp nicht bestanden, Entscheidung offen |
| 2 Aufschäumen | `theme/assets/howto-step2.mp4`, Poster `howto-step2-poster.webp` | angenommen |
| 3 Abspülen | `theme/assets/howto-step3.mp4`, Poster `howto-step3-poster.webp` | angenommen |

Kandidat Schritt 1, fertig kodiert, nur kopieren falls freigegeben:
`/private/tmp/claude-501/-Users-manue-Documents-soapsisters/84d4c1cf-dbb3-4fce-b7f3-f2007a28ffe5/scratchpad/sprint/media/v3/enc/howto-step1.mp4` (544.698 Byte) und `.../v3/enc/howto-step1-poster.webp` (gleicher Ordner).

## Wo die Clips hingehören

- **Startseite `?seite=buehne`, Section `how-to` (Anker `#so-gehts`):** je Schritt ein Block mit `video`-Einstellung oder als Asset per `asset_url`. Schrittnummer und Verb bleiben echtes HTML unter dem Clip. Ist kein Clip gesetzt, bleibt das bisherige Bild (`photo-howto-<n>-1200.webp`).
- **PDP (Link "So geht's:"):** dieselben drei Dateien, keine eigenen Varianten nötig.
- **Einbau (Startseiten- und PDP-Agent):** `muted loop playsinline`, ohne controls, `preload="none"`, `aria-hidden="true"`, Poster = `howto-step<n>-poster.webp`. Start erst bei Sichtbarkeit (IntersectionObserver), kein Start bei `prefers-reduced-motion: reduce` oder `saveData`. Clips sind 4 s, als Schleife läuft die Bewegung länger als 5 s, also Pause-Knopf (WCAG 2.2.2) oder nur einmal abspielen und auf dem letzten Frame stehen bleiben.
- Sections, CSS und JS wurden in diesem Schritt nicht angefasst.

## Dateien

| Datei | Größe | Format | Poster |
|---|---|---|---|
| `theme/assets/howto-step2.mp4` | 307.938 Byte (0,31 MB) | H.264 High, 720 x 720, 24 fps, 97 Frames (4,04 s), keine Tonspur | `howto-step2-poster.webp`, 11.058 Byte, Frame 0 |
| `theme/assets/howto-step3.mp4` | 432.035 Byte (0,43 MB) | wie oben | `howto-step3-poster.webp`, 10.726 Byte, Frame 0 |
| Kandidat `howto-step1.mp4` (Scratchpad) | 544.698 Byte (0,54 MB) | wie oben | `howto-step1-poster.webp`, 15.562 Byte, Frame 0 |

Alle unter dem Ziel von 0,6 MB je Schritt-Clip. Kodiert mit einem kleinen AVFoundation-Encoder (`tools/leanenc`, Zielbitrate 1,15 Mbit/s), weil die avconvert-Presets keine Bitrate erlauben: `Preset640x480` ergab für Schritt 1 noch 1,32 MB, `Preset960x540` 1,97 MB. Qualität gegen das Original (PSNR, jeder 8. Frame): Schritt 1 min. 36,9 / Mittel 38,6 dB, Schritt 2 37,6 / 39,9 dB, Schritt 3 37,6 / 40,0 dB, sichtbar verlustfrei auf Kachelgröße. Die Artlist-Rohdateien (1440 x 1440, 10 bis 12,5 MB) hatten bereits keine Tonspur.

Rohdateien: `/private/tmp/claude-501/-Users-manue-Documents-soapsisters/84d4c1cf-dbb3-4fce-b7f3-f2007a28ffe5/scratchpad/sprint/media/v3/raw/step<n>-raw.mp4`.

## Generierung und Credits

| Schritt | Modell | Einstellungen | Startbild | Credits |
|---|---|---|---|---|
| 1 | Kling v3 Pro (1080), No Audio, I2V | 4 s, 1:1, 1080p, Ton aus | echtes Theme-Foto `photo-texture-lollipop-1600.webp`, quadratisch beschnitten | 400 |
| 2 | wie oben | wie oben | echter Freisteller `cut-sponge-pink.webp` lokal auf schlichte Fliesenwand mit Ablage gesetzt (Python, kein KI-Bild) | 400 |
| 3 | wie oben | wie oben | gleiches Startbild wie Schritt 2 | 400 |
| **Summe** | | | | **1.200** |

Generierungs-IDs: Schritt 1 `01a19d3b-7d44-7d88-853a-26d30e2ecda1`, Schritt 2 `01a19d3b-7d53-710a-b128-b1598fc20ba1`, Schritt 3 `01a19d3b-7de7-7152-b167-e658da12d829`. Laufzeit rund 65 Minuten. Prompts siehe Bericht an die Hauptsitzung, inhaltlich wie `storyboard-videos.md` V3, angepasst an die Startbilder.

## Prüfungen

Werkzeuge im Scratchpad unter `sprint/media/tools/`: `camlock.py` (Frame gegen Frame 0, ORB über das ganze Bild), `vs_source.py` (Frames gegen das Startbild, liest jetzt die Clipgröße selbst statt fest 1924 x 1076), neu `camlock_bg.py` (ORB nur außerhalb des Motivs plus Phasenkorrelation in Hintergrundstreifen). Abnahme laut Storyboard: Skalierung unter 0,3 %, Verschiebung unter 1,5 px, Randdifferenz unter 4, ROI unter 3.

Wichtig zur Einordnung: `camlock.py` misst über das ganze Bild. In V3 bewegt und verformt sich das Motiv selbst (Schwamm, Schaum, Mousse, Löffel), deshalb meldet es auch bei stehender Kamera "NOT LOCKED". Entscheidend ist der Hintergrund. V3 hat außerdem keine festen Overlays, die Kamerabewegung ist hier eine Qualitätsfrage, kein Platzierungsproblem.

### Schritt 2 Aufschäumen: angenommen

- `camlock.py` (ganzes Bild): Randdifferenz max. 4,20, Skalierung 1,96 %, Verschiebung 38,5 px: NOT LOCKED. Ursache: die Merkmale liegen fast alle auf dem Schwamm, der sich verformt. Die Randdifferenz kommt von Wassertropfen auf der Ablage im unteren Rand.
- ROI linke Fliesen (0,02 / 0,10 / 0,18 / 0,40): 2,67 ok. ROI rechte Fliesen (0,80 / 0,10 / 0,18 / 0,40): 2,48 ok.
- `camlock_bg.py` (Motiv ausgeschlossen): Phasenkorrelation in den Fliesenstreifen max. 0,93 px, also Kamera steht. ORB auf den Fliesen 0,50 % / 3,7 px, aber nur rund 190 Merkmale auf gleichförmigem Fugenraster, dort unzuverlässig.
- `vs_source.py`: Frame 0 gegen Startbild Skalierung 1,0000, Verschiebung 0,0 px, mittlere Differenz 2,01.
- Sichtprüfung: keine Hände, kein Tiegel, kein Text. Ein rosa Mousse-Tupfer erscheint oben auf dem Schwamm, ein Wasserstrahl kommt von oben, weißer Schaum breitet sich aus, kleine Pfützen auf der Ablage. Blumen-Print und Farbe bleiben erhalten. Der Schaum wirkt etwas flächig (weißer Fleck), der Schwamm verformt sich leicht. Für eine Kachel in Ordnung.

### Schritt 3 Abspülen: angenommen

- `camlock.py`: Randdifferenz max. 1,67 (ok), Skalierung 7,17 %, Verschiebung 106 px: NOT LOCKED, wieder durch den Schwamm, der unter dem Wasserstrahl leicht wandert.
- ROI linke Fliesen 1,86 ok, rechte Fliesen 1,48 ok.
- `camlock_bg.py`: Skalierung 0,10 %, Verschiebung 1,4 px, Phasenkorrelation max. 0,18 px: **BG LOCKED**.
- `vs_source.py`: Frame 0 Skalierung 1,0000, Verschiebung 0,0 px, Differenz 2,00.
- Sichtprüfung: keine Hände, kein Tiegel, kein Text. Wasser läuft von oben über den Schwamm, Schaum spült seitlich ab, am Ende ist der Schwamm sauber, zwei Blasen steigen oben. Der Print verschiebt sich mit dem Schwamm minimal, Form und Farbe stimmen.

### Schritt 1 Nehmen: Kamera-Check nicht bestanden, Entscheidung offen

- `camlock.py`: Randdifferenz max. 25,16, Skalierung 3,47 %, Verschiebung 47,2 px, ROI unten links 7,62, ROI unten rechts 20,33: NOT LOCKED. Der Holzlöffel füllt die obere Bildhälfte und läuft durch den Rand, das treibt diese Werte, sie sagen allein wenig.
- Hintergrund unten (Phasenkorrelation, Streifen links unten und rechts unten): bei Frame 30 links -5,6 px, rechts +6,5 px, also ein kurzes Hineinzoomen von etwa 0,9 %. Am Ende (Frame 96) links -3,8, rechts +1,0 px, Rest-Zoom etwa 0,36 %. Um Frame 39 ist die Messung unzuverlässig (Korrelation 0,03 bis 0,27, Löffelschatten).
- `vs_source.py`: Frame 0 Skalierung 1,0000, Differenz 2,15; Frame 96 Skalierung 1,0077, Verschiebung -3,7 / -10,5 px gegen das Startbild.
- Sichtprüfung: keine Hände, kein Tiegel, kein Text. Ein Holzlöffel kommt von oben, sticht eine Portion aus dem Tupfer, verlässt das Bild, eine luftige Bruchkante bleibt. Inhaltlich genau richtig.
- Einordnung: Die Kamera "atmet" einmal leicht (Spitze etwa 0,9 %, auf 720 px Darstellung rund 6 px) und steht am Ende 0,36 % gezoomt. Das reißt die Schwelle von 0,3 %. Da V3 keine Overlays hat, ist das auf Kachelgröße kaum sichtbar. Ich empfehle, den Clip anzunehmen. Laut Vorgabe der Hauptsitzung lege ich ihn trotzdem nicht ins Theme, bis entschieden ist.
- Retake-Job, falls gewünscht (400 Credits, nicht abgeschickt; Prompt mit stärkerer Ruhe-Anweisung, Startbild unverändert, Asset `2889e274-bd6f-4c13-9f21-1b8e2f6755ba`): siehe Bericht an die Hauptsitzung.

## Offene Punkte

- Entscheidung Schritt 1: Kandidat annehmen (0 Credits) oder ein Retake (400 Credits).
- Startseiten- und PDP-Agent: Clips einbauen wie oben beschrieben.
