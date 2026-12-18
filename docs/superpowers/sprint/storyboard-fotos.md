# Storyboard Produktfotos SOAP SISTER

Stand: 2. November 2026. Status: **wartet auf Freigabe**. Es ist noch kein Bild generiert.

## Auf einen Blick

- 11 Motive, 25 Generierungen, alle mit **Nano Banana Pro** (2K), dem Modell, mit dem auch der freigegebene Bühnen-Hero gebaut ist.
- **Kosten: 25 x 160 = 4.000 Credits** bei je einer Variante. Mit zwei Varianten zur Auswahl pro Motiv: 8.000 Credits. Auf dem Artlist-Konto sind aktuell rund 304.000 Credits frei.
- Methode wie beim Hero: Die KI baut nur das **Set** (Podest, Fliesen, Licht, Seifenblasen, Hände). Tiegel, Schwamm und Ente setzen wir danach lokal als echte Freisteller ein (Script `hero/compose.py`, mit Kontaktschatten). Die KI zeichnet nie einen Tiegel und nie ein Etikett. So stimmen Logo, Sorte, Füllmenge und Pflichtangaben auf jedem Bild.
- Bildsprache aus dem CI-Moodboard: weiche, wellige Schaumpodeste, Pastellverläufe, schwebende Seifenblasen, Tageslicht von oben links. Farben je Sorte aus dem CI:

| Sorte | Podest | Akzent | Hintergrund |
|---|---|---|---|
| Lollipop | #E08FBC | #751F65 | #F6D3E4 nach Flieder |
| Coconut | #EAEDE8 | #CACAC4 | #EAEDE8 nach Weiß |
| Marshmallow | #A9DDF3 (Pastell von #21B5EA) | #1D3F51 | #DDF1FA nach Weiß |

## Was du freigeben musst

1. Die Motivliste unten (streichen, tauschen, ergänzen).
2. Eine oder zwei Varianten pro Motiv (4.000 oder 8.000 Credits).
3. Die offenen Punkte am Ende, vor allem: Sind die Tiegel-Freisteller aus dem Moodboard das finale Etikett?

## Vorhandene echte Freisteller (werden eingesetzt)

| Datei in `theme/assets/` | Größe |
|---|---|
| `jar-cut-lollipop.webp`, `jar-cut-coconut.webp`, `jar-cut-marshmallow.webp` (250-g-Tiegel, Vorderseite) | 1200 px breit |
| `sponge-pink-cut.webp`, `sponge-white-cut.webp`, `sponge-blue-cut.webp` | 632 x 760 px |
| `duck-pink-cut.webp`, `duck-white-cut.webp`, `duck-blue-cut.webp` | ca. 670 x 800 px |
| `swirl-cut.webp` (Mousse-Swirl aus dem CI, nur rosa) | 1000 x 830 px |

Fehlen: 75-g-Tiegel, Etikett-Rückseite, offener Tiegel (siehe offene Punkte).

## Ist-Zustand im Shop (Vorschau)

- PDP: genau ein Bild, der Tiegel-Freisteller flach auf Rosa. Keine Textur, keine Anwendung, kein Set, keine Größe. Die Set-Box zeigt Schwamm und Ente als Mini-Freisteller ohne Bühne.
- Startseite (Bühne): Hero passt. Darunter haben "So geht's", Feelgood, Markengeschichte und Newsletter keine eigenen Bilder im Hero-Look.
- Warenkorb: Thumbnails sind die rohen Freisteller ohne einheitlichen Hintergrund.

---

## Die Motive

Exportgrößen: Nano Banana Pro liefert in 2K. Bei 16:9 sind das 2752 x 1536 px (gemessen am Hero), bei 4:5 rund 1850 x 2300 px. Wir exportieren als WebP in den genannten Zielgrößen.

### 1. Packshot auf Schaumpodest (3 Sorten)

- **Zweck:** Erstes Galeriebild der PDP und Produktkarte. Die Sorte ist sofort an der Farbe erkennbar.
- **Einsatz:** Produktbild 1 bei lollipop, coconut, marshmallow (`sections/main-product.liquid`, Galerie aus `product.images`), Produktkarten (`snippets/product-card.liquid`, `sections/product-shop.liquid`).
- **Format:** 4:5, Export 1600 x 2000 px (dazu 800 x 1000 für Karten).
- **Bildaufbau:** Ein welliges Podest mittig im unteren Drittel, viel Luft darüber, drei Seifenblasen oben rechts, zwei Schaumkugeln in der Akzentfarbe am Boden.
- **Einsetzen:** Tiegel der Sorte mittig auf das Podest, ca. 85 % der Podestbreite, Kontaktschatten wie im Hero.
- **Modell:** Nano Banana Pro, 2K, 1 Bild je Sorte.
- **Kosten:** 160 Credits je Sorte, zusammen **480**.
- **Prompt (Lollipop, die anderen Sorten tauschen nur die Farbwerte aus der Tabelle):**
  > 4:5 portrait studio packshot set. A single soft, wavy, foam-textured cylindrical podium in candy pink #E08FBC stands centred in the lower third, its flat top empty and evenly lit, seen from a slight 15 degree angle. Seamless background gradient from pale pink #F6D3E4 to soft lilac, three translucent soap bubbles floating upper right, two small matte foam balls in plum #751F65 on the floor. Soft diffused daylight from upper left, gentle contact shadows, photoreal, clean e-commerce look with generous empty space above the podium. Nothing on the podium top. No jars, no containers, no packaging, no labels, no text, no logos, no rubber ducks, no sponges, no people.

### 2. Textur der Mousse (3 Sorten)

- **Zweck:** Zeigt, was "Mousse statt Duschgel" heißt: luftig, fest, fluffig. Beantwortet die Frage "Wie fühlt sich das an?" ohne Werbeversprechen.
- **Einsatz:** Produktbild 2 der drei Mousse-PDPs.
- **Format:** 4:5, Export 1600 x 2000 px.
- **Bildaufbau:** Makro eines Mousse-Swirls mit weichen Spitzen auf Schaumfläche in der Sortenfarbe, sehr geringe Schärfentiefe, Streiflicht.
- **Einsetzen:** Nichts. Das Bild zeigt nur Textur, keinen Tiegel.
- **Wichtig:** Die Mousse-Farbe muss mit der echten Mousse übereinstimmen. Vor Live-Gang mit einem Handyfoto der echten Mousse abgleichen, sonst ist das Bild irreführend.
- **Modell:** Nano Banana Pro, 2K.
- **Kosten:** 3 x 160 = **480**.
- **Prompt (Lollipop; Coconut "soft pale grey-white" auf #EAEDE8, Marshmallow "light icy blue" auf #A9DDF3):**
  > 4:5 portrait macro close-up of a generous swirl of whipped shower mousse with soft peaks and airy micro bubbles, colour pale peachy pink, resting on a matte foam surface in candy pink #E08FBC. Very shallow depth of field, soft side light revealing the fluffy texture, a few tiny soap bubbles. Photoreal cosmetic texture photography. No container, no jar, no packaging, no labels, no text, no logos, no hands, no people.

### 3. Schaum in der Hand (3 Sorten)

- **Zweck:** Anwendung und Größenverhältnis der Portion. Keine Gesichter.
- **Einsatz:** Produktbild 3 der Mousse-PDPs.
- **Format:** 4:5, Export 1600 x 2000 px.
- **Bildaufbau:** Offene Hand und Unterarm von oben, Schaumwölkchen in der Handfläche, nasse Fliesen in der Sortenfarbe, freie Fläche unten rechts.
- **Einsetzen:** Netzschwamm der passenden Farbe unten rechts, leicht angeschnitten, mit weichem Schatten.
- **Modell:** Nano Banana Pro, 2K.
- **Kosten:** 3 x 160 = **480**.
- **Prompt (Lollipop; die anderen tauschen Schaumfarbe und Fliesenfarbe):**
  > 4:5 portrait. A woman's open hand and forearm only, seen from above, palm up, holding a small cloud of pale peachy pink lather, wet skin with fine water droplets, natural unretouched skin, short natural nails. Background: wet pastel pink square tiles, soft bathroom daylight, light steam. Calm empty tile area in the lower right for a product cutout. Cropped at the forearm, no face, no body beyond the forearm. No jars, no containers, no bottles, no sponges, no rubber ducks, no labels, no text, no logos.

### 4. Feelgood-Set je Sorte (3 Sorten)

- **Zweck:** Zeigt das Set als Einheit und schiebt den Warenkorbwert (Mousse + Schwamm + Ente in einer Farbe).
- **Einsatz:** Produktbild 4 der Mousse-PDPs, Hauptbild der Feelgood-Set-Produkte, Set-Box auf der PDP (`main-product.liquid`, `product__set`).
- **Format:** 4:5, Export 1600 x 2000 px.
- **Bildaufbau:** Drei Podeste in Sortentönen: hoch hinten links, mittel vorne rechts, flach und breit vorne mittig.
- **Einsetzen:** Tiegel auf das hohe Podest, Ente auf das mittlere, Schwamm auf das flache, je mit Kontaktschatten.
- **Modell:** Nano Banana Pro, 2K.
- **Kosten:** 3 x 160 = **480**.
- **Prompt (Lollipop):**
  > 4:5 portrait studio set. Three soft, wavy, foam-textured podiums of different heights in candy pink #E08FBC tones grouped together: a tall one at the back left, a medium one front right, a low wide one front centre, all with empty flat tops. Seamless background gradient from pale pink #F6D3E4 to soft lilac, two translucent soap bubbles, soft diffused daylight from upper left, gentle contact shadows, photoreal e-commerce look. Nothing on the podium tops. No jars, no containers, no packaging, no labels, no text, no logos, no rubber ducks, no sponges, no people.

### 5. Größenvergleich 250 g und 75 g

- **Zweck:** Nimmt die Unsicherheit bei der Größenwahl: Auf dem Handy ist sonst nicht zu sehen, wie groß 75 g im Vergleich zu 250 g sind.
- **Einsatz:** Produktbild 5 der Mousse-PDPs (ein Hintergrund, pro Sorte einmal composited).
- **Format:** 4:5, Export 1600 x 2000 px.
- **Bildaufbau:** Zwei neutrale graue Podeste gleicher Höhe nebeneinander, das linke breiter.
- **Einsetzen:** 250-g-Tiegel links, 75-g-Tiegel rechts, maßstabsgetreu nach den echten Maßen. Beschriftung "250 g" und "75 g" setzt das Theme als Text, nicht die KI.
- **Blockiert durch:** Freisteller des 75-g-Tiegels und die echten Maße beider Tiegel fehlen. Ohne diese Daten bauen wir das Motiv nicht.
- **Modell:** Nano Banana Pro, 2K.
- **Kosten:** **160**.
- **Prompt:**
  > 4:5 portrait studio set. Two soft foam-textured podiums side by side in light warm grey #CACAC4, the left one wider, both with empty flat tops at the same height, standing on a pale grey #EAEDE8 floor that meets a seamless off-white wall. Even soft daylight, gentle contact shadows, photoreal, neutral and calm so size differences read clearly. Nothing on the podium tops. No jars, no containers, no packaging, no labels, no text, no logos, no rubber ducks, no sponges, no people.

### 6. Duschnische, Lifestyle Startseite (Desktop und Handy)

- **Zweck:** Holt die Bühnenwelt ins echte Bad. Zeigt, wo der Tiegel steht.
- **Einsatz:** Startseite `?seite=buehne`, Markengeschichte (`sections/brand-story.liquid`), als Art Direction mit eigenem Handybild.
- **Format:** 16:9, 2752 x 1536 px, Export 2400 x 1340 und 1400 x 781 (wie Hero). 9:16, 1536 x 2752 px, Export 1200 x 2150.
- **Bildaufbau:** Rosa Fliesen, breites weißes Steinregal im rechten unteren Drittel, Morgenlicht durch Milchglas, etwas Dampf. Links ruhige Fläche für die Headline.
- **Einsetzen:** Alle drei Tiegel auf dem Regal, leicht versetzt, Lollipop vorne.
- **Modell:** Nano Banana Pro, 2K, zwei Formate.
- **Kosten:** 2 x 160 = **320**.
- **Prompt (für beide Formate gleich):**
  > Photoreal bathroom lifestyle scene. A built-in shower niche with glossy pastel pink square tiles and a wide white stone shelf in the lower right third; the shelf is empty. Soft morning daylight through frosted glass from the left, light steam, water droplets on the tiles, a folded pale pink towel and a small eucalyptus sprig at the far edge of the shelf. Large calm area of tiles on the left for a headline. Editorial interior photography, gentle and warm. Nothing standing in the shelf centre. No jars, no bottles, no containers, no labels, no text, no logos, no rubber ducks, no sponges, no people.

### 7. Badewannenrand, Zubehör

- **Zweck:** Bühne für Enten und Schwämme, damit Zubehör nicht wie Beiwerk aussieht.
- **Einsatz:** Zubehör-Bereich der Startseite und Zubehör-Kollektion, Produktbild 2 der sechs Zubehör-PDPs (schwamm-*, ente-*).
- **Format:** 3:2, Export 1800 x 1200 px.
- **Bildaufbau:** Rand einer weißen freistehenden Wanne mit dichtem Schaum, auf Augenhöhe, linkes vorderes Drittel des Rands frei. Wand Pastellblau.
- **Einsetzen:** Drei Enten auf dem Rand, drei Schwämme an einem Haken oder auf dem Rand daneben.
- **Modell:** Nano Banana Pro, 2K.
- **Kosten:** **160**.
- **Prompt:**
  > 3:2 landscape lifestyle scene. The rim of a white freestanding bathtub filled with dense soft bubble foam, seen at eye level; the flat wide rim in the front left third is empty. Background: pastel sky blue wall #BFE6F6 with soft lilac light, a few translucent soap bubbles in the air, warm soft daylight. Editorial, calm, playful. Nothing on the rim. No jars, no bottles, no containers, no labels, no text, no logos, no rubber ducks, no sponges, no people.

### 8. "So geht's" in drei Schritten

- **Zweck:** Die drei Schritte Nehmen, Aufschäumen, Abspülen als einheitliche Bildreihe. Ersetzt `step-swirl.jpg`, `step-cloud.jpg`, `step-bubbles.jpg`, die nicht zum Hero passen.
- **Einsatz:** `sections/how-to.liquid` auf Startseite und PDP.
- **Format:** 4:5, Export 1200 x 1500 px je Schritt.
- **Bildaufbau und Einsetzen:**
  - a) Nehmen: Fingerspitze mit einem Klecks Mousse, unten links unscharf Platz. Dort Lollipop-Tiegel unscharf einsetzen.
  - b) Aufschäumen: Zwei nasse Hände mit Schaum. Rechts am Rand rosa Netzschwamm einsetzen.
  - c) Abspülen: Schulter und Oberarm unter dem Wasserstrahl, von hinten, ohne Gesicht. Kein Freisteller.
- **Modell:** Nano Banana Pro, 2K.
- **Kosten:** 3 x 160 = **480**.
- **Prompts:**
  > a) 4:5 portrait close-up. A woman's index fingertip holding a small dollop of fluffy pastel pink whipped mousse, hand entering from the right, fingertip in sharp focus in the centre. Blurred pastel pink tiled background, soft daylight. The lower left third is empty and out of focus for a product cutout. Hand and fingers only, no face. No jars, no containers, no labels, no text, no logos.

  > b) 4:5 portrait close-up. Two wet hands rubbing a soft white foam lather, creamy bubbles spilling between the fingers, water droplets, pastel pink tiled background, bright soft bathroom daylight. The right edge stays calm for a product cutout. Hands and forearms only, no face. No sponges, no jars, no containers, no labels, no text, no logos.

  > c) 4:5 portrait. A shoulder and upper arm under a soft stream of warm shower water rinsing off the last foam, seen from behind at shoulder height, droplets glistening, pastel pink tiles, light steam, soft daylight. Shoulder and arm only, no face, no hair in frame, calm and non-sexual. No jars, no sponges, no labels, no text, no logos.

### 9. Feelgood-Set Gruppenbild (alle drei Sorten)

- **Zweck:** Das Sortiment auf einen Blick, Einstieg in den Set-Kauf.
- **Einsatz:** Feelgood-Sektion der Startseite (`sections/feelgood.liquid`), Kopfbild der Set-Kollektion, Social-Sharing-Bild.
- **Format:** 16:9, 2752 x 1536 px, Export 2400 x 1340. Dazu 4:5, Export 1200 x 1500 fürs Handy.
- **Bildaufbau:** Drei Podestgruppen (rosa links, weiß mittig, blau rechts), je ein hohes und ein flaches Podest. Verlauf rosa nach blau wie im Hero.
- **Einsetzen:** Pro Gruppe Tiegel auf das hohe Podest, Ente und Schwamm auf das flache.
- **Modell:** Nano Banana Pro, 2K, zwei Formate.
- **Kosten:** 2 x 160 = **320**.
- **Prompt (für beide Formate gleich):**
  > Studio set. Three groups of soft, wavy, foam-textured podiums: a candy pink #E08FBC group on the left, a warm off-white #EAEDE8 group in the centre, a pastel sky blue #A9DDF3 group on the right, each group with one tall and one low podium, all tops flat and empty. Seamless gradient background from pale pink on the left to pale blue on the right, a few translucent soap bubbles, small matte foam balls on the floor, soft diffused daylight from upper left, gentle contact shadows, photoreal e-commerce look. Nothing on any podium top. No jars, no containers, no packaging, no labels, no text, no logos, no rubber ducks, no sponges, no people.

### 10. Thumbnails für Warenkorb und Upsell (3 Hintergründe, 9 Produkte)

- **Zweck:** Einheitliche, gut lesbare Mini-Bilder im Warenkorb-Drawer, auf der Warenkorbseite und in der Set-Box. Ein Blick reicht, um Sorte und Artikel zu erkennen.
- **Einsatz:** `sections/cart-drawer.liquid`, `sections/main-cart.liquid`, `product__set-image` in `main-product.liquid` (80 px), Produktkarten bei Bedarf.
- **Format:** 1:1, rund 2048 x 2048 px, Export 800 x 800 und 400 x 400.
- **Bildaufbau:** Ein flaches, breites rundes Podest in der Sortenfarbe, von leicht oben, schlichter Verlauf. Reduziert, damit es bei 80 px noch klar ist.
- **Einsetzen:** Pro Farbe drei Composites: Tiegel, Schwamm, Ente. Zusammen 9 Bilder aus 3 Generierungen.
- **Modell:** Nano Banana Pro, 2K (kostet gleich viel wie 1K).
- **Kosten:** 3 x 160 = **480**.
- **Prompt (Lollipop):**
  > Square studio set for small product thumbnails. One low, wide, foam-textured round podium in candy pink #E08FBC centred, its flat top empty and filling about 70 percent of the frame width, seen from slightly above. Plain seamless background gradient from pale pink #F6D3E4 to soft lilac, soft even daylight, faint contact shadow. Minimal and clean so it reads at 80 pixels. Nothing on the podium. No jars, no containers, no packaging, no labels, no text, no logos, no rubber ducks, no sponges, no people.

### 11. Schaumwolke für Newsletter-Anmeldung

- **Zweck:** Ruhiger Hintergrund für das Anmeldeformular, nimmt die rosa Wolke aus dem Moodboard auf.
- **Einsatz:** `sections/signup.liquid` auf Startseite.
- **Format:** 16:9, 2752 x 1536 px, Export 2400 x 1340 und 1400 x 781.
- **Bildaufbau:** Rosa Schaumwolke und Seifenblasen auf rosa-fliederfarbenem Verlauf, Mitte frei fürs Formular.
- **Einsetzen:** Nichts.
- **Modell:** Nano Banana Pro, 2K.
- **Kosten:** **160**.
- **Prompt:**
  > Wide atmospheric background. A soft cloud of pastel pink whipped foam and translucent soap bubbles drifting across a pale pink #F6D3E4 to lilac gradient, airy and light, a large calm empty area in the centre for a form, photoreal, soft daylight. No products, no jars, no labels, no text, no logos, no people.

---

## Kosten gesamt

Jede Zahl ist ein exaktes Angebot von Artlist für genau diesen Prompt mit diesen Einstellungen (Nano Banana Pro, 2K, 1 Bild). Der Preis ist bei allen Formaten gleich.

| Nr. | Motiv | Generierungen | Credits |
|---|---|---|---|
| 1 | Packshot je Sorte | 3 | 480 |
| 2 | Textur je Sorte | 3 | 480 |
| 3 | Schaum in der Hand | 3 | 480 |
| 4 | Feelgood-Set je Sorte | 3 | 480 |
| 5 | Größenvergleich | 1 | 160 |
| 6 | Duschnische (16:9 + 9:16) | 2 | 320 |
| 7 | Badewannenrand | 1 | 160 |
| 8 | So geht's, 3 Schritte | 3 | 480 |
| 9 | Feelgood-Gruppe (16:9 + 4:5) | 2 | 320 |
| 10 | Thumbnails, 3 Farben | 3 | 480 |
| 11 | Newsletter-Wolke | 1 | 160 |
| | **Summe** | **25** | **4.000** |

- Zwei Varianten pro Motiv zur Auswahl: 320 statt 160 Credits je Generierung, **8.000 Credits** gesamt.
- Puffer für Nachbesserungen (ca. 5 Neuversuche): rund 800 Credits.
- Sparoption: Motiv 5 erst bauen, wenn der 75-g-Freisteller da ist (minus 160).

## Ablauf nach Freigabe

1. Generieren in einem Rutsch (25 Jobs), Kontaktbogen zur Auswahl an Manuel.
2. Podest-Oberkanten pro Bild ausmessen und in `compose.py` eintragen (wie beim Hero).
3. Freisteller einsetzen, Kontaktschatten, Export als WebP in den Zielgrößen nach `theme/assets/`.
4. Sichtprüfung bei 1440 und 390 px Breite, dann Übergabe an PDP, Startseite und Warenkorb.

## Offene Punkte (vom Kunden zu klären)

- **Finales Etikett:** Die Tiegel-Freisteller stammen aus den Moodboard-Renderings. Sind das die echten Etiketten? Wenn nicht, brauchen wir Fotos der echten Tiegel und stellen neu frei, bevor etwas live geht.
- **75-g-Tiegel:** Foto oder Rendering für den Freisteller und die Außenmaße beider Größen (Höhe, Durchmesser). Sonst entfällt Motiv 5.
- **Offener Tiegel:** Für ein Bild "Tiegel offen mit Mousse" braucht es ein echtes Foto. Die KI darf den Tiegel nicht zeichnen. Bis dahin übernimmt Motiv 2 die Textur.
- **Mousse-Farbe:** Ein Handyfoto der echten Mousse je Sorte bei Tageslicht, um die Farbe in Motiv 2, 3 und 8 abzugleichen.
- **Etikett-Rückseite:** Optional als letztes Galeriebild für INCI und Pflichtangaben. Braucht ein echtes Foto.
- **Hände:** Eine Hand und Hautton oder bewusst wechselnd über die Sorten? Vorschlag: wechselnd.

## Hinweise für die anderen Agenten

- **PDP:** Galerie auf festes Seitenverhältnis 4:5 stellen. Reihenfolge Packshot, Textur, Hand, Set, Größe. Alt-Texte pro Bild, z. B. "Duschmousse Lollipop im 250-g-Tiegel auf rosa Podest".
- **Startseite:** Markengeschichte und Feelgood brauchen ein Bildfeld mit getrenntem Desktop- und Handybild (`<picture>`), Newsletter ein Hintergrundbild mit ruhiger Mitte.
- **Warenkorb:** Thumbnails sind 1:1 mit Hintergrund. Kein zusätzlicher farbiger Kasten dahinter.
- Bis die Bilder da sind, bleiben die vorhandenen Freisteller im Einsatz.
