# Freisteller (Cutouts), Stand 2026-11-02

Klassische Bildbearbeitung der echten Produktbilder. Nichts davon ist KI-generiert. Alle Dateien liegen neu in `theme/assets/`. Keine bestehende Datei wurde überschrieben oder gelöscht (die alten `jar-cut-*.webp` und `*-cut.webp` bleiben unverändert).

Format: WebP mit Alpha, Qualität 90, Alpha verlustfrei. Langer Rand genau 1200 px, dazu je eine `-600`-Kopie (premultiplied heruntergerechnet, kein Rand). Alpha eng beschnitten.

Kontaktbogen (hell und dunkel nebeneinander): `/private/tmp/claude-501/-Users-manue-Documents-soapsisters/84d4c1cf-dbb3-4fce-b7f3-f2007a28ffe5/scratchpad/sprint/media/cutouts-sheet.png`

## Dateien

| Datei | Größe | Quelle | Hochskaliert |
|---|---|---|---|
| cut-jar-lollipop.webp / -600 | 1200x936 | theme/assets/jar-lollipop.jpg (1000x508) | 2,2x |
| cut-jar-coconut.webp / -600 | 1200x924 | theme/assets/jar-coconut.jpg (1000x508) | 2,1x |
| cut-jar-marshmallow.webp / -600 | 1200x935 | theme/assets/jar-marshmallow.jpg (1000x508) | 2,2x |
| cut-sponge-pink.webp / -600 | 993x1200 | CI-Guide PDF, Seite 10, Bild 927 mit Soft-Mask 926 (1264x842) | 1,6x |
| cut-sponge-white.webp / -600 | 993x1200 | CI-Guide PDF, Seite 10, Bild 929 mit Soft-Mask 928 | 1,6x |
| cut-sponge-blue.webp / -600 | 993x1200 | CI-Guide PDF, Seite 10, Bild 931 mit Soft-Mask 930 | 1,6x |
| cut-duck-pink.webp / -600 | 1036x1200 | CI-Guide PDF, Seite 10, Bild 989 mit Soft-Mask 990 (1536x1024) | 1,3x |
| cut-duck-white.webp / -600 | 1009x1200 | CI-Guide PDF, Seite 10, Bild 925 mit Soft-Mask 924 | 1,3x |
| cut-duck-blue.webp / -600 | 988x1200 | CI-Guide PDF, Seite 10, Bild 923 mit Soft-Mask 922 | 1,3x |

Die CI-Guide-PDF ist dieselbe Datei wie "Soapsister_CI-Guide 1.pdf" im Soapsister-Drive. Im Soapsister-Ordner des Drive liegen sonst keine Produktfotos (nur Logos als PDF, Rechtstexte, Artikeldaten). Bilder anderer Kunden im Drive wurden nicht angefasst.

## Vorgehen

**Tiegel.** Die Tiegel haben eine geometrische Form, deshalb ist die Maske vektorartig aufgebaut statt gepinselt: Etikett als Rechteck mit 4 px Eckradius (in Quellpixeln), Schalenflanke aus den gemessenen Kanten pro Zeile (Polynom 4. Grades, Ausreißer verworfen), Boden aus der dunkelsten Kontaktlinie pro Spalte. Linke und rechte Hälfte werden gemittelt, die Form ist also exakt symmetrisch. Die Maske wird direkt in Zielgröße mit Kantenglättung gerendert und 0,6 Quellpixel nach innen gezogen, damit kein heller Hintergrundsaum bleibt. Randpixel bekommen die Farbe aus dem Inneren (Dekontamination). Der Bodenschatten auf der Unterlage ist entfernt, die Abschattung im Glasboden selbst bleibt, weil sie zum Produkt gehört.

**Schwämme und Enten.** Die Designerin hat in der CI-PDF zu jedem Bild eine Freistellmaske (Soft-Mask) mitgeliefert. Diese Masken sind die Grundlage, sie sind genauer als jede automatische Freistellung. Nachgearbeitet:
- Rahmenlinie am Bildrand und Splitter außerhalb des Produkts entfernt.
- Kontaktschatten unter Rosa- und Weiß-Ente entfernt, unterste Kontaktlinie aller Enten um 3 px gekappt (sonst dunkler Strich auf farbigem Grund).
- Innenwerte von 254 auf voll deckend 255 gesetzt (die Originalmaske war im Körper minimal transparent).
- Weiße Hintergrundpixel, die die Maske nahe der Kontur eingeschlossen hatte, entfernt (Schwämme, Rosa- und Blau-Ente). Bei der Weiß-Ente bewusst nicht, weil dort der Körper selbst weiß ist.
- Harte, treppige Masken (Schwämme, Blau-Ente) beim Hochskalieren geglättet.
- Farbe aus dem CMYK der PDF. Die Farbwerte stimmen mit den bisherigen theme-Bildern überein (Abweichung unter 2 Tonwerten), es gibt also keinen Farbsprung zur aktuellen Seite.

Geprüft wurde jedes Motiv bei 100 % an Etikettecken, Übergang Etikett zu Schale, Flanke, Boden, Bandschlaufe und Halsbeuge, jeweils auf Weiß, Dunkellila (#1c1228) und Pink (#ec408c).

## Qualitätshinweise

- **Tiegel sind hochskaliert (rund 2,2x).** Die einzige Quelle mit Etikett ist 1000x508 px, der Tiegel selbst ist darin nur etwa 540 px breit. Die Kanten sind sauber, weil die Maske in Zielgröße gerendert wird, aber Etiketttext und Mousse-Textur sind bei 1200 px sichtbar weich. Für Hero und PDP-Zoom bitte ab 900 px Darstellungsbreite lieber die `-600`-Datei nicht weiter aufblasen und, wenn möglich, Originale anfordern (siehe unten).
- Die Tiegel in der CI-PDF (Seite 8, 2067x1550) sind ältere Mockups ohne Etikett und in anderen Farben (Mint, Flieder, Pfirsich). Sie zeigen nicht das aktuelle Produkt und wurden deshalb nicht verwendet.
- Rechts auf dem Etikett sitzt ein heller Glanzstreifen aus dem Render, am "R" ein kleiner heller Zwickel. Beides ist im Original so und keine Freistellspur.
- Die Weiß-Ente hat auf sehr hellem Grund naturgemäß wenig Kontrast. Auf Weiß braucht sie einen getönten Hintergrund oder einen weichen Schatten im CSS (`filter: drop-shadow(...)`), sonst verschwindet die Kontur.
- Schwämme: Die Kontur der Designer-Maske ist eine geglättete Hüllkurve, einzelne abstehende Netzfäden sind nicht enthalten. Das ist für Shop-Kacheln richtig, für extreme Zooms nicht.
- Kein Schatten in den Dateien. Wo ein Bodenschatten gewünscht ist, im CSS ergänzen, damit er zur jeweiligen Fläche passt.

## Offene Punkte für den Kunden

- Original-Packshots der drei Tiegel in hoher Auflösung (mindestens 2500 px breit, idealerweise PSD oder PNG mit Freistellpfad). Damit werden die Tiegel-Freisteller ohne Hochskalierung neu gebaut.
- Gibt es das Feelgood-Set als eigenes Foto? Bisher nicht vorhanden. Bis dahin lässt sich das Set nur aus den drei Einzel-Freistellern zusammensetzen.

## Arbeitsdateien (lokal, nicht im Theme)

Skripte und Prüfbilder: `/private/tmp/claude-501/-Users-manue-Documents-soapsisters/84d4c1cf-dbb3-4fce-b7f3-f2007a28ffe5/scratchpad/sprint/cutouts/` (`jar_cut.py`, `jar_render.py`, `acc_cut.py`, `crops.py`, extrahierte PDF-Bilder in `src/`).
