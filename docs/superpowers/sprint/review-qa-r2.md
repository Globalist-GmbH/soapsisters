# QA-, Funnel- und Rechts-Review, Runde 2 (Abnahme der Builder-Berichte)

Stand: 02.11.2026, unabhängige Prüfung nach den Berichten von Hero, Startseite, PDP und Cart. Ich habe keine Theme-Datei geändert. Den geteilten Warenkorb der Vorschau habe ich am Ende geleert.
Belege (Skripte, Logs, Screenshots): `/private/tmp/claude-501/-Users-manue-Documents-soapsisters/84d4c1cf-dbb3-4fce-b7f3-f2007a28ffe5/scratchpad/sprint2/qa-r2/`
(flow-log.txt, flow2.mjs, o320.mjs, colors.txt, a11y.txt, prices.txt, txt-*.txt, html/*.html, home-d-s*.jpg, hm-sheet*.jpg, pdp-d-sheet.jpg, pm-sheet*.jpg, cart-sheet.jpg, drawer-*.jpg).

## Geprüft und in Ordnung

- **Tests:** `node --test test/*.test.mjs` läuft grün, 196 von 196, am Anfang und am Ende der Prüfung.
- **Seiten:** `/?seite=buehne`, `/`, alle 9 PDPs und `/cart` liefern 200. Ich habe keine JS-Exception und keinen Konsolenfehler gefunden, bei 1440 und bei 390 mobil.
- **Abläufe bei 1440 und 390 mobil:**
  - Die Hero-Chips funktionieren: Nach der Wahl von Marshmallow wird aus "Duft wählen" (#shop) der Button "Marshmallow ansehen" (/products/marshmallow).
  - Das Set auf der Startseite legt 101 + 401 + 501 in den Warenkorb, das sind 26,70 €. Der Drawer öffnet, der Fokus liegt im Drawer und die Live-Region sagt 26,70 €.
  - Bei den Sortenkarten landet die Größe 75 g Marshmallow (302) korrekt im Warenkorb.
  - Im Drawer erhöht + die Menge um 1, Entfernen nimmt die Zeile heraus.
  - Auf der PDP: "In den Warenkorb" öffnet den Drawer. Danach heißt der Set-Button "Schwamm und Ente dazu" und legt nur 401 + 501 dazu. Damit ist QA-Befund 10 behoben.
  - Auf `/cart`: Menge +1 ändert die Summe von 26,70 € auf 42,60 €, danach gehen Entfernen und der leere Warenkorb mit den Sortenkarten.
- **Tastatur:** Die Fokusfalle im Drawer läuft im Kreis, mit einem 3px-Outline in Plum. Alle Schritt-Buttons sind 44x44. Escape schließt den Drawer, der Fokus springt zurück auf "In den Warenkorb".
- **Reduced Motion:** Mit reduzierter Bewegung läuft keine Endlos-Animation und kein Video, `scroll-behavior` steht auf auto.
- **Farben:** Der Scan aller berechneten Hintergrund-, Text- und Rahmenfarben auf Bühne, Lollipop, Coconut, Marshmallow, Ente Blau, Schwamm Weiß und Cart findet nur CI-Farben und keinen einzigen UI-Verlauf. Damit sind CI-Befunde 1, 3 und 12 und QA-Befund 5 behoben.
- **Typografie:** Alle Ostrich-Headlines laufen in 900, in Versalien und mit 0,055 em. Ich habe keine negative Laufweite gemessen, damit ist QA-Befund 7 auf Hero, PDP und Cart behoben. Der Fließtext steht in "Soap Text" (Barlow Condensed) 400/600.
- **Kontrast:** Ich habe alle Textknoten auf 8 Seiten bei 1440 und 390 gemessen und keinen AA-Fehler gefunden. Die einzigen Treffer sind die dekorativen Pluszeichen im Set (#E08FBC auf Weiß, aria-hidden).
- **Gedankenstrich:** Ich finde kein U+2014 und kein U+2013 im gerenderten HTML der 12 Seiten und keins in theme/. Treffer gibt es nur als Prüf-Regex in den Tests.
- **Grundpreis und Steuerhinweis:**
  - Grundpreis und "inkl. MwSt., zzgl. Versand" stehen an Hero, Karten, Set (Startseite und PDP), Größen-Kacheln, "andere Sorten", Drawer, Warenkorb-Übersicht und leerem Warenkorb.
  - Die PDP-Sticky-Leiste trägt jetzt den Steuerhinweis, damit ist die Hälfte von QA-Befund 9 behoben.
  - Ausnahme: siehe Befund 4.
- **Erfundene Belege:** keine Sterne, kein Review- oder AggregateRating-Schema, home-reviews rendert nichts. Ich habe keine Haut- oder Wirkversprechen gefunden. "200 Tiegel / Ladies Wiesn" ist auf der Bühne weg (QA 2 behoben).
- **Fakten gegen facts.md:** Diese Angaben stimmen mit facts.md überein:
  - 96 % (einmal je Seite)
  - 250 g / 75 g
  - die Düfte (Orange und Granatapfel, Kokos, Buttermilch)
  - INCI je Sorte, mit bereinigtem "Lauryl Sulfosuccinate"
  - die Lieferzeit 1 bis 3 Werktage DHL
  - die Zahlarten aus [V]
  - hello@soapsister.de und die Adresse
  - die Claim-Schreibweise. Im Footer, im Hero und im Claim-Band steht kein Punkt nach TOGETHER IN CARE (QA 4 und CI 8 behoben).
- **FAQ-Schema:** Das FAQPage-Schema passt zu den sichtbaren Fragen: 6 auf der Bühne, 5 auf der PDP, 8 auf `/`.
- **PDP:** Die vollständige INCI steht jetzt auf der PDP (QA 8 behoben). Die Flavour-Farbpaare greifen, "So geht's" ist auf Lollipop rosa (QA 6 und CI 4 behoben).
- **Querscrollen:** Bei 1440 und 390 auf allen Prüfseiten keins. Bei 320 keins auf Bühne, `/` und `/cart`. Das Drawer-Problem, das der Hero-Agent gemeldet hat, ist nicht mehr messbar, und die Startseite hat bei 390 genau 390 px.
- **Links:** Alle Anker haben ein Ziel. Die einzigen 404 sind `/policies/*`, `/collections/*` und `/pages/widerruf`, und die gibt es nur in der Vorschau nicht.

## Befunde

### Kritisch

1. **Die Ankündigungsleiste verspricht weiter 10 % auf jeder Seite** (global, `sections/announcement.liquid` Z. 17 und 23). Dort steht "10 % auf deine erste Bestellung mit dem Newsletter" mit dem Link `/#newsletter`. Das ist ein Rabatt ohne Grundlage: facts.md Abschnitt 5 sagt, er darf erst genannt werden, wenn das Klaviyo-Popup live ist, und Klaviyo ist nicht verbunden. Dazu bricht der Funnel: Das Signup der Bühne ("Neue Düfte zuerst") bietet keinen Rabatt. Auf dem Phone kostet die Leiste außerdem zwei Zeilen über dem Hero, und der Link ist nur 26 px hoch. Das Problem war schon in Runde 1 Befund 1 und haben Hero, Home und Cart als Bitte gemeldet. Bisher hat sich niemand darum gekümmert.
   Fix: Den Block "10 %" aus dem Preset und den Standardtext entfernen (oder leer lassen) und nur die Lieferzeit stehen lassen. Den Link-Eintrag auf min-height 44px bringen.

### Wichtig

2. **Die FAQ ist nicht vereinheitlicht, die beiden Agenten haben getauscht** (home und pdp). Laut Bericht nutzen beide Seiten jetzt dasselbe Bauteil. Tatsächlich nutzt `templates/index.buehne.json` den Typ `faq` (sections/faq.liquid) und `templates/product.json` den Typ `home-faq`. Folgen:
   - (a) PDP bei 320 px ist 344 px breit. Die Ursache sind `.home-acc` in `#shopify-section-faq` mit right=344, weil die mobile Regel fehlt (o320.mjs). Das trifft alle PDPs.
   - (b) Die PDP-Headline "Bevor du bestellst" steht in Satzschreibung und ohne Ostrich. Das widerspricht CI S. 5 (pdp-d-sheet.jpg).
   - (c) Die Startseiten-FAQ ist eine offene Liste in Ink, die PDP-FAQ ein Akkordeon in Plum. Das sind zwei Looks.

   Fix: Für ein Bauteil entscheiden (Empfehlung: `faq.liquid` als Akkordeon mit `t-headline`, Plum, `--track-display`) und beide Templates darauf umstellen. Die mobile Regel (grid-column 1 / -1 unter 900px) muss mit rein.
3. **Die alte Startseite `templates/index.json` ist die Standard-Startseite in Shopify und enthält Inhalte, die nicht freigegeben sind** (home/global). Auf `/` stehen "HOL DIR 10 %" und "Trag dich ein und bekomm 10 % auf deine erste Bestellung". Dazu kommt "Der erste Auftritt war die Ladies Wiesn 2026 ... mit 200 von Hand beklebten Tiegeln" (txt-old.txt Z. 159, 200, 202). Wird das Theme so veröffentlicht, sieht die Kundschaft diese Seite und nicht `index.buehne`.
   Fix: Vor dem Livegang `index.buehne.json` zur `index.json` machen, oder in `index.json` die 10-%-Texte und den Wiesn-Satz leeren. Die Freigabe für Wiesn hat die Kundin noch nicht gegeben.
4. **In der mobilen Leiste auf `/cart` steht der Preis ohne Steuerhinweis** (cart, `sections/main-cart.liquid` Z. 293 bis 295). Die Leiste zeigt nur "Zwischensumme 26,70 € / Zur Kasse". Das ist der Rest von QA-Befund 9 und PDP-Bitte 6. In der Übersicht darunter steht der Hinweis, in der fixierten Leiste fehlt er.
   Fix: `{% render 'tax-note' %}` klein unter die Summe in `.cart-page__bar-total` setzen.
5. **Die Mood-Bilder unter "Gegründet von Veronika Löwen" wirken wie ein Foto der Gründerin** (home, `sections/home-brand.liquid`). Direkt neben der Headline stehen das CI-Porträt (blonde Frau mit Kaugummiblase) und das Gruppenbild aus CI S. 12 (home-d-s3.jpg). Wer die Seite ansieht, hält das Porträt für Veronika. Das ist eine Personenaussage ohne Grundlage, und das Bild wirkt KI-generiert. Einen Text über Veronika gibt es nicht, nur "Fragen oder Ideen?".
   Fix: Bis zum echten Foto entweder die Headline neutral halten (zum Beispiel "Über uns") oder die Mood-Bilder vom Gründerinnen-Block trennen, etwa das Billboard allein. Founder-Foto und Statement stehen als Lücke 10 in facts.md.
6. **Auf der Startseite fehlen "Mit Aloe Vera und Mandelöl" und "Abgefüllt in Franken" jetzt ganz** (hero und home). Der Home-Agent hat beides unten gestrichen, weil "der Hero es trägt". Der Hero hat aber die Faktenzeile auf leer gesetzt. txt-buehne.txt: Mandelöl kommt 0x vor, Franken 0x. Aloe kommt nur in den INCI-Listen vor. Diese Etikett-Aussage (CI S. 9) ist das einzige belegte Inhalts-Argument.
   Fix: Hero und Home sollen sich einigen. Vorschlag: In der Faktenleiste "Aus München" gegen "Mit Aloe Vera und Mandelöl" tauschen oder ergänzen. Die Bitte an den Hero aus dem Home-Bericht ist damit offen.
7. **Die So-geht's-Videos sind da, aber nicht eingebaut** (home und pdp). `theme/assets/howto-step1..3.mp4` mit Postern liegen in assets, und `videos-manifest.md` gibt es. In `index.buehne.json` sind die Blöcke s0 bis s2 aber leer (`video_url: ""`), deshalb rendert keine Seite ein `<video>`. Achtung: Laut Manifest hat Schritt 1 den Kamera-Check knapp nicht bestanden, die Entscheidung ist offen. Die Datei liegt trotzdem schon im Theme.
   Fix: Schritt 2 und 3 eintragen. Schritt 1 erst nach Freigabe durch Manuel, bis dahin bleibt dort das Foto.

### Klein

8. **Die Aussage zur Lieferzeit steht dreimal auf jeder PDP** (pdp). Sie steht im Kaufblock, im Akkordeon "Versand und Rückgabe" und in der FAQ. Auch die Versandkosten und die 14 Tage Widerruf stehen im Akkordeon und in der FAQ (txt-lollipop.txt).
   Fix: Das Akkordeon "Versand und Rückgabe" streichen, weil die FAQ beides beantwortet, oder die drei FAQ-Fragen dazu auf der PDP weglassen.
9. **Zielflächen unter 44 px** (cart als Owner von Header und Footer).
   - Menü-Button mobil: 33x44
   - Wortmarke im Header: 132x29
   - Footer-Link "AGB": 24x44
   - Nav-Link "Fragen" auf der PDP: 41x44
   - Titel-Links der Karten: 31 bis 35 px hoch (auf der Bühne mobil "LOLLIPOP" 103x31)
   - Auf `/` und `/cart`: die Sortenlinks mit 22 px Höhe

   Fix: Padding oder min-height 44px setzen.
10. **Der Footer verlinkt "AGB", obwohl es keine AGB gibt** (cart als Footer-Owner, `sections/footer.liquid` Z. 61). facts.md Lücke 6 sagt, die AGB fehlen. Ein Link auf eine leere Richtlinie ist vor dem Livegang ein Problem.
    Fix: Den Link erst setzen, wenn die AGB hinterlegt sind, oder als Launch-Checkpunkt führen. Gleiches gilt für Rechtsform und Impressum (Lücke 5).
11. **Die Startseiten-FAQ-Headline steht in Ink statt Plum** (home oder base.css, `.faq__title`). Alle anderen Headlines auf Weiß und Coconut sind Plum. Das ist die Bitte aus dem Home-Bericht und ist mit Befund 2 zu lösen.
12. **`.page__title` hat weiter `letter-spacing: -.01em` und `line-height: .9`** (pages.css Z. 8). `/cart` überschreibt das, andere Seitentitel (Seiten, 404, Suche, Konto) nicht. Das ist Rest von QA 7 und eine Bitte aus dem Cart-Bericht.
    Fix: `var(--track-display)` und `var(--lh-display)`.
13. **Das Organization-JSON-LD zeigt noch auf `wordmark.png`** (layout/theme.liquid Z. 39). Header und Footer nutzen die CI-SVGs. Fix: auf eine PNG-Version von `logo-wortmarke.svg` zeigen lassen. Das Product-JSON-LD nennt als Bild weiter `jar-cut-lollipop.webp` statt des neuen Packshots.
14. **Niemand sendet das Event `cart:updated`** (cart, theme.js). pdp.js hört darauf (Z. 26), aber theme.js sendet es nie. Die PDP verfolgt den Warenkorb nach eigener Aussage bisher selbst über die Fetches, und im Test hat das funktioniert. Das Event bleibt trotzdem eine offene Bitte vom PDP-Agenten.
    Fix: nach jedem erfolgreichen `/cart/add.js` und `/cart/change.js` `document.dispatchEvent(new CustomEvent('cart:updated'))`.
15. **Das Set auf der Startseite legt immer auch die Mousse in den Warenkorb** (home). Die PDP prüft das schon ("Schwamm und Ente dazu"), die Startseite nicht. Wer den Tiegel schon hat, bekommt mit dem Startseiten-Set einen zweiten.
    Fix: dieselbe /cart.js-Prüfung wie in pdp.js.

## Nur in der Vorschau, kein Theme-Fehler

- `/policies/*`, `/pages/widerruf` und `/collections/*` geben 404. `<title>` lautet überall "Soapsister", und `/cart.js` liefert kein `handle`.
- Die Preise sind Platzhalter (facts.md): Nur 15,90 € liegt in Stefans Rahmen.
- Der Warenkorb der Vorschau ist für alle Agenten gemeinsam. Bei parallelen Läufen kann `/cart.js` fremde Zeilen zeigen.
- Ganzseiten-Screenshots auf dem Phone zeigen am Ende Kopf und Leiste ein zweites Mal. Das ist ein Effekt der Aufnahme, kein Fehler im Layout.

## Bitte an andere (offene Punkte nach Owner)

- **announcement / layout:** 1, 3 (Template-Entscheidung), 13.
- **home:** 2 (FAQ-Bauteil), 3, 5, 6, 7, 11, 15.
- **pdp:** 2 (FAQ-Typ und 320 px), 7, 8.
- **hero:** 6.
- **cart (Header, Footer, Cart):** 4, 9, 10, 14.
- **pages.css / base.css:** 11, 12.
- **Kundin oder Manuel fragen:**
  - Start des 10-%-Angebots
  - Freigabe für Ladies Wiesn
  - echtes Founder-Foto und Statement
  - Freigabe für Video Schritt 1
  - AGB und Rechtsform
  - finale Verkaufspreise
