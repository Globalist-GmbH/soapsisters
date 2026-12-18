# CI-Bilder und Freisteller (Runde 2)

Stand: 02.11.2026. Quelle: CI-Guide von Harold Lazaro (ci.pdf, 13 Seiten). Keine KI-Generierung, nur Bildbearbeitung.

Wichtig: Das sind die Markenbilder des Designers aus dem CI-Guide (Moodboard und Packaging-Renderings), keine Produktfotos. Ob wir sie im Shop zeigen dürfen, vor allem die Bilder mit Menschen (Porträt, Gruppe), muss die Kundin bestätigen. Bis dahin nur intern oder als Platzhalter verwenden.

## So wurde extrahiert

- Alle Bilder kommen aus den eingebetteten Rasterbildern des PDFs in voller Auflösung (pymupdf), nicht aus Seiten-Screenshots. Farbumrechnung CMYK nach RGB über MuPDF, geprüft gegen den Seitenrender (Abweichung unter 2 Tonwerten).
- Die Logos auf Tiegeln, Enten und Billboard liegen im PDF als Vektor über dem Foto. Für diese Bilder wurde die Seite isoliert gerendert: alle anderen Bilder der Seite entfernt, Seitentitel ("SOAPSISTER / DIE WELT" usw.), Sortennamen, Trennlinien und die Marke "HAROLD LAZARO DESIGN" per Redaction entfernt, Auflösung exakt auf die Pixeldichte des Fotos gesetzt. So bleibt das Logo scharf und das Foto in Originalauflösung.
- Freisteller: Alpha kommt aus der Original-Maske (SMask) des Designers, nicht aus einer Freistellung gegen Weiß. Die Farbe am Rand ist dadurch nicht mit Weiß vermischt: kein heller Saum, keine Treppenkanten (geprüft bei 100 % und 300 % auf #1D3F51, #21B5EA und #751F65). Streupixel und eine Randlinie in den Schwamm-Masken wurden entfernt.
- Skripte: `/private/tmp/claude-501/-Users-manue-Documents-soapsisters/84d4c1cf-dbb3-4fce-b7f3-f2007a28ffe5/scratchpad/sprint2/ci/scripts/` (lib.py, extract.py, export.py, retouch.py).
- Kontaktbogen: `/private/tmp/claude-501/-Users-manue-Documents-soapsisters/84d4c1cf-dbb3-4fce-b7f3-f2007a28ffe5/scratchpad/sprint2/ci/contact.jpg`

## Dateien (alle in theme/assets)

| Datei | Quelle | Was zu sehen ist | Vorschlag Slot | Alt-Text |
|---|---|---|---|---|
| ci-billboard-2400.webp, ci-billboard-1400.webp | S. 6 | Rosa Wolke vor blauem Himmel, Plakatwand mit Wortmarke + Claim des Designers. Seitentitel und Designer-Marke entfernt | Vollflächiges Markenbild, z. B. Abschnitt vor dem Footer oder Über uns. Das Foto ist im PDF nur 1136 px breit, die 2400er Datei ist ein 2,1-fach hochgerechneter Render, für Vollbild am Desktop etwas weich | Plakatwand mit dem SOAP SISTER Logo, davor eine rosa Wolke am blauen Himmel |
| ci-billboard-blank-1136.webp, -700.webp | S. 6 | Dieselbe Szene, Plakatwand leer rosa (Originalfoto ohne Vektorlogo) | Hintergrund, wenn Text als echter HTML-Text darüber steht | Leere rosa Plakatwand hinter einer rosa Wolke am blauen Himmel |
| ci-bubbles-940.webp, -600.webp | S. 1 und S. 13 links | Rosa 3D-Kugeln mit Podest, Hochformat, ohne Bildmarke | Hintergrund für Newsletter, Über uns oder Set-Teaser, Bildmarke kann als SVG darüber | Rosa Kugeln in verschiedenen Größen um ein rundes Podest |
| ci-cut-swirl.webp (1028 px), ci-cut-swirl-600.webp | S. 11 | Rosa Mousse-Swirl, transparent, ohne den Claim-Text | Ersatz für swirl-cut.webp (Befund 5), auf Weiß, Rosa oder Blau | Rosa Mousse in Form eines Sahnehäubchens (oder leer lassen, wenn dekorativ) |
| ci-pack-front-2400.webp, -1200.webp | S. 7 links | Lollipop-Tiegel von vorne, Banderole mit Wortmarke und Claim | PDP-Galerie Lollipop, Packaging-Abschnitt | Lollipop Duschmousse im Tiegel, Vorderseite mit SOAP SISTER Banderole |
| ci-pack-back-2400.webp, -1200.webp | S. 7 rechts | Lollipop-Tiegel von hinten, Etikett mit Inhaltsstoffen, 250 ml, Barcode | PDP-Galerie Lollipop. Hinweis: Etikett ist ein Entwurf des Designers, Text vor Verwendung gegen das echte Etikett prüfen | Rückseite des Lollipop Tiegels mit Inhaltsangabe und 250 ml |
| ci-jar-coconut-1400.webp, -700.webp | S. 8 | Coconut-Tiegel (Cool Gray), Sortenname entfernt | Sortenkarte Coconut, PDP | Coconut Duschmousse im Tiegel mit grauer Banderole |
| ci-jar-lollipop-1400.webp, -700.webp | S. 8 | Lollipop-Tiegel (237 C mit 242 C) | Sortenkarte Lollipop, PDP | Lollipop Duschmousse im Tiegel mit rosa Banderole |
| ci-jar-marshmallow-1400.webp, -700.webp | S. 8 | Marshmallow-Tiegel (2985 C mit 3025 C) | Sortenkarte Marshmallow, PDP | Marshmallow Duschmousse im Tiegel mit blauer Banderole |
| ci-jar-bubblegum-, ci-jar-cottoncandy-, ci-jar-lemoncake-1400/-700.webp | S. 8 untere Reihe | Drei weitere Sorten aus dem CI | NICHT im Shop verwenden, nicht im Sortiment. Nur für ein späteres "Bald da", wenn die Kundin das bestätigt | (keiner, nicht einbinden) |
| ci-set-jar-coconut/-lollipop/-marshmallow-900.webp, -600.webp | S. 10 | Kleinere Tiegel-Fotos aus dem Feelgood-Set, Sortenzeile entfernt | Set-Baukasten, Warenkorb-Upsell | Coconut / Lollipop / Marshmallow Duschmousse im Tiegel |
| cut-duck-pink-logo.webp (789 px), -600.webp | S. 13 | Rosa Ente mit Aufdruck "SOAP SISTER" in 242 C, transparent | PDP Ente Rosa, Set, Hero (Befund 13) | Rosa Badeente mit SOAP SISTER Aufdruck |
| cut-duck-white-logo.webp (768 px), -600.webp | S. 10 | Weiße Ente mit grauem Aufdruck, transparent | PDP Ente Weiß, Coconut-Set | Weiße Badeente mit grauem SOAP SISTER Aufdruck |
| cut-duck-blue-logo.webp (776 px), -600.webp | S. 10 | Blaue Ente mit Aufdruck in 3025 C, transparent | PDP Ente Blau, Marshmallow-Set | Blaue Badeente mit dunkelblauem SOAP SISTER Aufdruck |
| ci-cut-sponge-pink/-white/-blue.webp (644 px), -600.webp | S. 10 | Netzschwamm mit Schlaufe und Blüten-Applikation, transparent, ohne Bodenlinie | PDP Schwamm, Set-Baukasten | Rosa / Weißer / Blauer Netzschwamm mit Schlaufe |
| ci-portrait-736.webp, -480.webp | S. 5 und S. 12 | Frau mit blondem Bob, rosa Kaugummiblase, rosa Ohrringe, ohne Text | Markenwelt, Über uns, Newsletter. Nur nach Freigabe | Frau mit blondem Bob bläst eine rosa Kaugummiblase |
| ci-together-1080.webp, -700.webp | S. 12 rechts | Mehrere Frauen in rosa Badeanzügen, liegend, Ausschnitt Beine und Hüften, ohne "TOGETHER IN CARE" | Bild zum Claim "Together in care", Text als HTML darüber. Nur nach Freigabe | Frauen in rosa Badeanzügen liegen nebeneinander auf einem Handtuch |
| ci-sofa-736.webp, -480.webp | S. 13 rechts | Laptop auf rosa Ledersofa, Bildschirm leer rosa (Logo war Vektor) | Optional, z. B. Newsletter oder Kontakt | Aufgeklappter Laptop mit rosa Bildschirm auf einem rosa Sofa |

Die Fotos haben im PDF nur diese Größe. Porträt (736 px), Gruppe (1080 px), Kugeln (941 px) und Sofa (736 px) eignen sich deshalb nicht für Vollbild am Desktop, eher für halbe Breite oder Hochformat-Kacheln.

## Befunde aus review-ci.md

- **5 (Freisteller mit Saum):** neu als ci-cut-swirl.webp, cut-duck-*-logo.webp und ci-cut-sponge-*.webp. Alpha aus der Designer-Maske, kein Saum. Die alten Dateien (swirl-cut.webp, cut-duck-*.webp, cut-sponge-*.webp) sind unverändert. Wer sie einbindet, tauscht nur den Dateinamen.
- **13 (Ente ohne Logo):** cut-duck-pink-logo, cut-duck-white-logo, cut-duck-blue-logo aus S. 10 und S. 13. Ob die echte Ente den Aufdruck trägt, ist weiter offen (Frage unten). Leichte senkrechte Streifen im Entenkörper stammen aus dem Original des Designers.
- **6 (gelbe Objekte im Hero):** neue Dateien hero-stage-wide-v2-2400.webp (2400 x 1340), hero-stage-wide-v2-1400.webp (1400 x 781), hero-stage-tall-v2-1200.webp (1200 x 1490), hero-stage-tall-v2-700.webp (700 x 869). Gleiche Maße wie die Originale, die Originale sind unverändert. Layout, Podeste und Tiegel sind pixelgleich.
  - Breit: gelbe Quietscheente entfernt, an derselben Stelle die rosa CI-Ente mit Logo. Gelbe Schwamm-Scheibe entfernt, an ihrer Stelle der weiße CI-Netzschwamm. Gelbe Kugel auf 2985 C #21B5EA umgefärbt (Schattierung erhalten), gelber Lichtreflex auf der rosa Nachbarkugel und am Boden neutralisiert. In der breiten Fassung gibt es nur diese eine gelbe Kugel.
  - Hoch: gelbe Ente durch die rosa CI-Ente ersetzt, gelbe Scheibe durch den weißen CI-Netzschwamm. Der Sockel des rosa Podests hinter der alten Scheibe ist aus seiner eigenen Struktur rekonstruiert, der gelbe Lichtreflex am Podest entfernt.
  - Neu gesetzte Objekte haben Kontakt- und Schlagschatten nach rechts wie die übrigen Requisiten. Bei 100 % geprüft (Kontaktpunkte, Kanten der Kugel, Übergang zum Podest).
  - Einbinden: der Hero-Agent tauscht in sections/hero-stage.liquid die Dateinamen auf die v2-Dateien. Ich habe keine Theme-Datei geändert.
  - Nicht geändert, aber aufgefallen: Die Blasen-Scheiben in Blau und Rosa (hohe Fassung) und die Pastellkugeln sind keine CI-Produkte, die Kundin hat sie aber freigegeben. Das mittlere Podest unter Coconut ist warmes Elfenbein, nicht Cool Gray.

## Fragen an die Kundin

1. Dürfen die Markenbilder aus dem CI-Guide (Billboard, Kugeln, Swirl, Porträt, Gruppe in Badeanzügen, Sofa) kommerziell im Shop und in Anzeigen genutzt werden? Wer hat die Rechte, gibt es bei den Bildern mit Menschen eine Freigabe der abgebildeten Personen oder sind die Bilder generiert?
2. Trägt die echte Badeente den Aufdruck "SOAP SISTER" wie im CI (S. 10, 13)? Sonst zeigen die neuen Enten-Freisteller ein Produkt, das es so nicht gibt.
3. Ist das Rückseiten-Etikett auf S. 7 (Inhaltsstoffe, 250 ml, Barcode) der finale Text? Vorher die Rückseite nicht als Produktfoto zeigen.
4. Bubble Gum, Cotton Candy und Lemon Cake (S. 8): kommen die Sorten, und dürfen wir sie zeigen?
5. Darf der Netzschwamm im Hero den Platz der Schwamm-Scheibe einnehmen (v2), oder soll die Bühne ohne Zubehör auskommen?
