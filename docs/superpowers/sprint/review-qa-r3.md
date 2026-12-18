# QA-, Funnel- und Rechts-Review, Runde 3 (Abnahme der Builder-Berichte)

Stand: 02.11.2026, unabhängige Prüfung nach den Berichten von global, Hero, Startseite, PDP und Cart. Ich habe keine Theme-Datei geändert. Den geteilten Warenkorb der Vorschau habe ich nach jedem Lauf geleert, er ist jetzt leer.

Belege (Skripte, Logs, Screenshots): `/private/tmp/claude-501/-Users-manue-Documents-soapsisters/84d4c1cf-dbb3-4fce-b7f3-f2007a28ffe5/scratchpad/sprint3/qa/`

- Skripte: audit.mjs, flow.mjs, cartpage.mjs, video.mjs, contrast.mjs, links.mjs, type.mjs, probe1 bis probe4.mjs
- Logs: audit.json, flow-log.txt, cart-log.txt, video-log.txt, contrast-log.txt, links-log.txt
- Bilder: sheet-home-a.jpg, sheet-home-b.jpg, sheet-home320.jpg, sheet-home1440.jpg, sheet-lolli.jpg, sheet-coco.jpg, sheet-marsh.jpg, sheet-marsh320.jpg, sheet-old-a.jpg, sheet-old-b.jpg, cart-filled-*.jpg, cart-empty-*.jpg, drawer-*.jpg, sticky-lollipop-*.jpg, vid-home-390.jpg, vid-pdp-390.jpg
- Gerendertes HTML aller 12 Seiten: html/*.html, Text: html/buehne.txt, html/lollipop.txt

Ich habe alle Übersichtsbilder angesehen. Die Phone-Prüfung lief mit mobile:true bei 390 und 320.

## Geprüft und in Ordnung

- **Tests:** `node --test test/*.test.mjs` läuft grün, 233 von 233, am Anfang und am Ende der Prüfung.
- **Seiten:** `/?seite=buehne`, `/`, alle 9 PDPs und `/cart` liefern 200. Ich habe keine JS-Exception und keinen Konsolenfehler gefunden, auf keiner Seite und bei keiner Breite (1440, 390 und 320 mobil).
- **Querscrollen:** `scrollWidth` ist auf allen 12 Seiten bei 1440, 390 und 320 gleich der Viewport-Breite. Kein Element in main ragt über den Rand (Galerie-Slides ausgenommen, wie vom Home-Agenten erbeten).
- **Abläufe bei 1440, 390 und 320 mobil** (flow-log.txt, cart-log.txt):
  - Die Startseitenkarten verlinken auf /products/lollipop, /coconut und /marshmallow.
  - "In den Warenkorb" auf allen drei PDPs öffnet den Drawer, der Fokus liegt auf "Schließen" und die Live-Region nennt die Summe. Escape schließt den Drawer, und der Fokus springt zurück auf den Button.
  - Die Button-Farben stimmen: Lollipop Plum (117,31,101), Coconut Ink (29,29,27), Marshmallow Navy (29,63,81). Alle Buttons sind 56px hoch.
  - Das PDP-Set erkennt die Mousse im Warenkorb ("Schwamm und Ente dazu") und legt nur 401 + 501 dazu.
  - Die Karte "Marshmallow 75 g" auf der Startseite legt 302 in den Warenkorb.
  - Ente Blau zeigt "Größe 6 x 6 x 4,5 cm, Farbe Blau" und landet im Warenkorb.
  - Die Fokusfalle im Drawer bleibt bei 40 Tabs innen (49 Ziele, von "Schließen" bis "Zur Kasse"), mit 3px Outline.
  - Im Drawer erhöht + die Menge, Entfernen nimmt die Zeile heraus, die Zwischensumme stimmt (66,20 €).
  - Auf `/cart` ändert + die Summe von 27,70 € auf 43,60 €. Danach gehen Entfernen und der leere Warenkorb mit den Sortenkarten.
- **Videos (Kundenentscheidung 2):** Auf der Bühne und auf Lollipop sind alle drei Clips `muted loop playsinline preload="none" aria-hidden="true"` mit Poster und ohne autoplay (video-log.txt). Sie laufen nur im Bild und halten an, wenn sie aus dem Bild scrollen. Der Pause-Button ist 44x44, und nach dem Klick bleibt der Clip auch nach dem Zurückscrollen stehen. Unter reduzierter Bewegung und mit Save-Data startet kein Clip, und die Buttons sind ausgeblendet. Coconut, Marshmallow und alle weißen und blauen Zubehörseiten rendern kein `<video>`, und die einzigen Lollipop-Bilder dort sind die Sorten-Chips und "Die anderen Sorten".
- **Rechts- und Inhaltsprüfung im gerenderten HTML aller 12 Seiten:** Es gibt kein "96 %", kein "natürliche Inhaltsstoffe", kein "10 %", kein "Fingerspitze", kein "Wiesn" und kein "200 Tiegel". Ich finde keinen Gedankenstrich (U+2014, U+2013, `&mdash;`) im DOM-Text und keinen in theme/. "96 %" kommt nur in einem Liquid-Kommentar in home-facts.liquid vor. Es gibt keine Sterne, kein Rating-Schema und keine Haut- oder Wirkversprechen.
- **Grundpreis und Steuerhinweis:** Den Grundpreis und "inkl. MwSt., zzgl. Versand" finde ich an jedem Preis auf Bühne, PDPs, Drawer und `/cart`:
  - Hero und Karten
  - Set auf Startseite und PDP ("darin Duschmousse Lollipop 250 g: (63,60 € / kg)")
  - Größen-Kacheln und "Die anderen Sorten"
  - PDP-Sticky (alle Breiten)
  - `/cart`-Sticky ("Zwischensumme 27,70 € inkl. MwSt., zzgl. Versand")
  - Upsell-Karten und der leere Warenkorb

  Die einzige Ausnahme ist die alte Startseite, siehe Befund 1.
- **Kontrast:** Ich habe alle Textknoten auf 8 Seiten bei 1440 und 390 gegen ihren berechneten Hintergrund gemessen und keinen AA-Fehler gefunden. Text auf Pink ist Ink (7,09:1), auch die Sublines im Claim-Band und in "So geht's".
- **Typografie:** Alle sichtbaren `.button` haben 16px, 0,8px Laufweite, Versalien, 600 und keine Rundung, auf allen Seiten und Breiten. Alle Ostrich-Headlines laufen in 900, in Versalien, mit 0,055 em und Zeilenhöhe 1,05. Die Größen sind nur die Rollenwerte (106,56 / 50,7 / 41,6 und 34,56 / 26px). In den CSS-Dateien gibt es kein `--step-statement`, keinen `.button`-Override und keine `clamp()`-Schriftgröße mehr. Die einzige Ausnahme ist das dekorative Plus `.pdp-bundle__plus`.
- **Kundenentscheidung 1:** Das Gruppenbild steht nur als Band "Together in care" (Startseite, Lollipop- und rosa Zubehör-PDP) mit neutralem Alt-Text. Neben "Soapsister ist eine neue Marke für Duschmousse, gegründet von Veronika Löwen" steht der Mousse-Swirl, keine Person. Das Porträt ist auf allen Seiten weg.
- **Fakten gegen facts.md:** Diese Angaben stimmen mit facts.md überein:
  - 250 g / 75 g
  - die Düfte
  - INCI je Sorte
  - "Mit Aloe Vera und Mandelöl" (CI S. 9)
  - "Abgefüllt in Franken"
  - "Aus München"
  - die Lieferzeit 1 bis 3 Werktage DHL
  - die Zahlarten
  - hello@soapsister.de und die Adresse
  - die Claim-Schreibweise

  Den CI-Tipp "Für den extra Fluff ..." gibt es auf Bühne und PDP.
- **Links, Formulare, Fokus:** Alle `#`-Anker haben ein Ziel. Es gibt keine doppelten IDs und kein Eingabefeld ohne Label. Beim Tab-Durchlauf hat jedes Ziel eine sichtbare Markierung. Die Mengen-Buttons der PDP zeigen sie über `:focus-within` am Rahmen. Die einzigen 404 sind `/policies/*`, `/pages/widerruf` und `/collections/*`, und die gibt es nur in der Vorschau nicht.
- **FAQ-Schema:** Das Schema passt zu den sichtbaren Fragen: 6 auf der Bühne, 4 auf der PDP, 8 auf `/`.
- **Reduced Motion und ohne JS:** Die Reveal-Klasse setzt nur JS. Unter reduzierter Bewegung läuft keine Endlos-Animation, und `scroll-behavior` steht auf auto.
- **Runde-2-Befunde erledigt:** 1 (10 % in der Leiste), 2 (FAQ ein Bauteil, PDP 320), 3 (Inhalte der alten Startseite), 4 (`/cart`-Sticky), 5 (Porträt), 6 (Etikett-Fakten), 7 (Videos), 8 (Lieferzeit dreifach), 9 (Header und Footer), 10 (AGB), 11, 12, 13 (Logo) und 14 (`cart:updated`). 15 ist halb erledigt, siehe Befund 8.

## Befunde

### Wichtig

1. **Auf der alten Startseite fehlen am Feelgood-Set Steuerhinweis und Grundpreis** (global, `templates/index.json` mit `sections/feelgood.liquid`). In allen drei Sortenpanels steht nur "Set in den Warenkorb 26,70 €" und "Netzschwamm Rosa 4,90 €" bzw. "Badeente Rosa 5,90 €". Es fehlt "inkl. MwSt., zzgl. Versand", und beim Set fehlt der Grundpreis der enthaltenen Mousse (audit.json, 9 Preise ohne Hinweis auf `/`; sheet-old-a.jpg und sheet-old-b.jpg). `index.json` ist in Shopify die Standard-Startseite. Wird das Theme so veröffentlicht, ist das ein PAngV-Verstoß.
   Fix: Unter Setpreis und Einzelpreisen `{% render 'tax-note' %}` setzen und beim Set "darin Duschmousse ... 250 g: (63,60 € / kg)" wie in home-set. Oder vor dem Livegang `index.buehne.json` zur `index.json` machen (offene Entscheidung aus dem global-Bericht).
2. **Die Mengen-Buttons der PDP sind bei 320 nur 40 px breit** (pdp, `assets/pdp.css` Z. 317: `.pdp-qty__step, .pdp-qty__input { width: 40px; }`). Auf allen 9 PDPs messe ich bei 320 mobil "−", das Feld und "+" mit je 40x56. Das liegt unter der 44px-Untergrenze. Bei 390 und 1440 sind es 44 px.
   Fix: Die Breite bei 44px lassen und den Platz beim Button "In den Warenkorb" holen (er umbricht schon sauber).
3. **Bei 320 brechen Sortennamen mitten im Wort um** (home, `assets/home.css` Z. 202 und 206, `overflow-wrap: anywhere`). Die Karte zeigt "MARSHMALLO / W" (`--step-headline-s` mit 26px auf 140px Spaltenbreite), und die Set-Bildunterschrift zeigt "NETZSCHWA / MM" (sheet-home320.jpg, seg-home320-03 und -05). Bei 360 und 390 passt beides. Auf der PDP hat der PDP-Agent dasselbe Problem schon gelöst.
   Fix: Wie bei den PDP-Chips eine Kappe unter 360px, zum Beispiel `font-size: min(var(--step-headline-s), 7.4vw)` für `.home-card__title`, und für die Bildunterschrift `overflow-wrap: normal` mit kleinerer Micro-Größe oder "Schwamm" als Kurzform.

### Klein

4. **Auf der alten Startseite steht ein leerer Plum-Block neben "For skin, soul"** (global, Brand-Sektion auf `/`, `span.brand__bubble` 71x38, sheet-old-b.jpg, seg-old390-09). Das ist der Rest des entfernten Porträt-Ausschnitts. Außerdem steht dort das Rezept "So geht's" auf Sky mit dem rosa Swirl, also mit gemischten Farbpaaren.
   Fix: Das Span oder seinen Hintergrund entfernen. Das erledigt sich auch, wenn `index.buehne.json` zur Startseite wird.
5. **"Die vollständige Liste steht auch auf jedem Tiegel" ist nicht belegt** (home, `home-ingredients` und die Startseiten-FAQ "Was ist drin?". Auf `/` steht derselbe Satz). Laut facts.md (INCI, "Widerspruch zum Etikett") weicht das Etikett im CI vom Datenblatt ab: "Sodium Chloride" statt "Maris Sal", kein Ethylhexylglycerin, und auf dem Coconut-Etikett steht die Lollipop-Liste. Die finale INCI ist Lücke 4.
   Fix: Den Satzteil "und auf jedem Tiegel" weglassen, bis die Kundin die Etiketten bestätigt.
6. **Im Akkordeon "Produktsicherheit" steht nur ein Warnsatz, ohne Hersteller oder verantwortliche Person** (pdp, `main-product.liquid` Z. 287 bis 313). Das Metafeld `hersteller` ist leer, das Theme ist dafür vorbereitet. Für den Livegang verlangt die GPSR (Art. 19) im Onlineangebot Name, Post- und E-Mail-Adresse. Die Rechtsform ist offen (facts.md Lücke 5). Der Satz "Nicht zum Verzehr geeignet. Außerhalb der Reichweite von Kindern aufbewahren." steht in keiner Quelle von facts.md. Er steht auch in der FAQ "Kann man die Mousse essen?".
   Fix: Als Launch-Punkt führen: Hersteller-Metafeld füllen, sobald die Rechtsform klar ist, und den Warnsatz mit dem finalen Etikett oder der Sicherheitsbewertung abgleichen.
7. **Die Pause-Buttons der Clips verhalten sich auf Startseite und PDP verschieden** (home und pdp). Auf der Startseite heißt der Button "Video anhalten: Nehmen" und hat kein `aria-pressed`. Auf der PDP heißt er "Clip 1 anhalten" und hat `aria-pressed`. Der Home-Agent hat gebeten, das anzugleichen.
   Fix: Ein Muster wählen, am besten das beschreibende Label der Startseite plus `aria-pressed`.
8. **Das Startseiten-Set prüft nur die Mousse** (home, home.js). Liegen Schwamm und Ente schon im Warenkorb, heißt der Button trotzdem "Schwamm und Ente dazu" und legt beide ein zweites Mal hinein (flow-log.txt: danach 401x2, 501x2).
   Fix: Alle drei Teile prüfen und den Button als "Schon komplett im Warenkorb" deaktivieren oder nur die fehlenden Teile anbieten.
9. **Der Set-Hinweis im Drawer folgt der ersten Zeile, nicht der zuletzt gelegten** (cart). Nach "Ist drin: Duschmousse Coconut 250 g" sagt der Drawer "Mit Netzschwamm und Badeente in Rosa wird daraus dein Feelgood-Set", weil Lollipop schon drin war.
   Fix: Den Hinweis aus der zuletzt hinzugefügten Mousse ableiten.
10. **"Die anderen Sorten" auf der PDP: Die Namenslinks sind zu klein** (pdp). Sie messen 35px hoch bei 1440 und 26px bei 320, zum Beispiel "COCONUT" 113x35 und 85x26. Die Startseitenkarten haben dafür schon `min-height: 44px`.
    Fix: Den Namenslinks ebenfalls `min-height: 44px` geben, wie `.home-card__title a`.
11. **Inline-Links unter 44 px außerhalb von Drawer und `/cart`** (global, base.css). Betroffen sind "Versand" im Steuerhinweis (44x18), "Datenschutzerklärung" im Signup (119x18) und hello@soapsister.de (138x22) auf Startseite und PDP. WCAG 2.5.8 nimmt Links im Fließtext aus, die vereinbarte Untergrenze ist aber 44px. Die Bitte des Cart-Agenten ist noch offen.
    Fix: Seine Hit-Area-Regel (`display:inline-block; padding:14px 4px; margin:-14px -4px`) nach base.css für `.tax-note a` und die Fließtext-Links übernehmen.
12. **Auf `/cart` geht nach einer Mengenänderung der Fokus verloren** (cart, `main-cart.liquid` Z. 366). Die Seite lädt nach `change.js` neu, und der Fokus steht danach auf `body`. Wer mit Tastatur oder Screenreader arbeitet, muss die Zeile neu suchen.
    Fix: Vor dem Reload den Zeilen-Key in `sessionStorage` merken und danach den Stepper dieser Zeile fokussieren.
13. **Das Product-JSON-LD zeigt alte Freisteller** (pdp). Als Bild steht dort `jar-cut-lollipop.webp` bzw. `duck-pink-cut.webp` statt des Packshots. Das ist der Rest von Runde-2-Befund 13.
    Fix: `product.featured_image` verwenden. In der Vorschau sieht man außerdem `https:/assets/...` als Logo-URL. Das kommt vom leeren `asset_url`-Host der Vorschau. In Shopify ergibt das `https://cdn...`.
14. **Die FAQ-Farbe läuft auf der PDP über `body:has(.pdp--blue/.pdp--grey)`** (home und pdp, `home.css` Z. 20 und 119, `pdp.css` Z. 17 und 18). Optisch funktioniert das, Navy und Ink stimmen. Die Bitte des PDP-Agenten nach einer Variable `--faq-head` ist aber offen.
    Fix: Home liest `var(--faq-head, var(--plum))`, und die PDP setzt die Variable.
15. **Die Chip-Ausnahme fehlt in typography.md** (global). Die PDP kappt "Marshmallow" in den Sorten-Chips auf `min(--step-headline-s, 1.8vw)`, mit 17px bei 600 und 15px bei 360. Die Rollentabelle nennt dafür `--step-headline-s`. Das ist die Bitte des PDP-Agenten.
    Fix: Einen Satz zur Ausnahme in "Rollen im Shop" ergänzen. Das gilt auch für Befund 3, falls die Karte ebenfalls gekappt wird.
16. **Auf der Marshmallow-PDP zeigt das Claim-Band das Billboard mit der rosa Wolke** (pdp, sheet-marsh320.jpg, seg-marsh320-07). Das ist ein CI-Bild, bringt aber Lollipop-Pink in die Sky/Navy-Seite. Coconut nutzt dafür den eigenen Tiegel aus CI S. 8.
    Fix: Für Marshmallow `ci-jar-marshmallow-1400.webp` (CI S. 8) oder `ci-billboard-blank` verwenden.
17. **"Rabattcode gibst du im nächsten Schritt ein." steht im Drawer und auf `/cart`** (cart). Das ist kein Rabattversprechen. Solange es keine Codes gibt und Klaviyo nicht live ist, deutet der Satz aber auf Rabatte hin.
    Fix: Den Satz weglassen oder als Einstellung mit leerem Standard anlegen, bis es Codes gibt.

## Nur in der Vorschau, kein Theme-Fehler

- `/policies/*`, `/pages/widerruf` und `/collections/*` geben 404. Meta-Description und `<title>` sind leer bzw. "Soapsister", weil die Vorschau keine Shop-Beschreibung hat.
- `/cart/add.js` nimmt in der Vorschau nur Formulardaten an, kein JSON. Variante 403 (Schwamm Blau) ist im Fixture absichtlich nicht verfügbar.
- Die Preise sind Platzhalter (Kundenentscheidung 5, facts.md). Nichts auf den Seiten nennt sie final. "Günstiger pro kg" wird aus den angezeigten Grundpreisen berechnet und bleibt deshalb auch bei neuen Preisen richtig.
- Der Warenkorb der Vorschau ist für alle Agenten gemeinsam.

## Bitte an andere (offene Punkte nach Owner)

- **global (base.css, typography.md, alte Startseite):** 1, 4, 11, 15
- **home:** 3, 5, 7, 8, 14
- **pdp:** 2, 6, 7, 10, 13, 14, 16
- **cart:** 9, 12, 17
- **hero:** keine offenen Punkte

## Für Manuel oder die Kundin

- **Startseite in Shopify:** Soll vor dem Livegang `index.buehne.json` zur `index.json` werden? Das löst die Befunde 1 und 4 auf einen Schlag.
- **Gruppenbild "Together in care":** Die Kundin soll das Band morgen auf ihrem Phone ansehen (Startseite, Lollipop- und rosa Zubehör-PDP). Getauscht wird es per Einstellung, ohne Code.
- **Launch-Punkte:**
  - Rechtsform und Impressum (Lücke 5)
  - Hersteller-Angabe für die GPSR (Befund 6)
  - AGB (Lücke 6)
  - finale INCI und Etikett (Lücke 4)
  - in Shopify aktivierte Zahlarten (der Footer nennt die Wunschliste aus [V])
  - Versandkosten (Lücke 7)
  - finale Preise
  - Entenaufdruck in den Cart-Bildern
- **Organisationsregel Globalist OS:** Sollen diese Entscheidungen aus Runde 3 im Globalist OS festgehalten werden?
  - 96 % bleibt bis zum Nachweis aus dem Shop.
  - Alle drei Clips laufen mit Pause-Button, nur in der Lollipop-Welt.
  - Das Gruppenbild ist ein Mood-Band, weit weg vom Gründerinnen-Text.
  - Der Button folgt der Micro-Rolle im Bold-Schnitt.

  Ich habe dort nichts geschrieben.
