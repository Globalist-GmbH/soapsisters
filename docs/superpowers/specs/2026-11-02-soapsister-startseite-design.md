# Soapsister Startseite: Design-Spec

Stand 02.11.2026. Lokale Vorschau, nichts wird committet, gepusht oder live geschaltet.

## Auftrag

Eine Shopify-Theme-Startseite (Liquid, Online Store 2.0) für Soapsister bauen, die sich am Moodboard orientiert. Moodboard und Marke sind der CI-Guide "Soapsister_CI-Guide 1.pdf" (Harold Lazaro Design, Seiten "Die Welt", "Die Schriften", "Die Sorten", "Feelgood Set"). Zuerst nur als lokale Vorschau für Manuel. Das GitHub-Repo `manuelkuehn13/soapsisters` ist leer und bleibt unangetastet: nichts überschreiben.

## Marke (aus dem CI-Guide)

- Claim: "For skin, soul and sisterhood." Zweiter Claim: "Together in care."
- Schriften: Headline Ostrich Sans, Subline und Body Trade Gothic Cond.
- Farben: Cool Gray 1C #EAEDE8, Cool Gray 5C #CAC8C4, Lollipop #E08FBC mit #751F65, Marshmallow #21B5EA mit #1D3F51, Coconut in den Grautönen.
- Bildwelt: rosa Bubbles, Mousse-Swirl, Bubble-Gum-Girl, Billboard in einer rosa Wolke, Tiegel in drei Sorten, Schwamm und Badeente je Sorte.
- Logo: Wortmarke mit Blasen-O, Bildmarke "S" in der Blase.

## Direction (taste-skill, seed 1132960934)

"The sentence is the layout", Farben und Schriften aus der Marke (`--keep palette,type`).

Idee: Auf dieser Seite wird die Blase im O des Soapsister-Logos zum Bildplatz im Claim. Die Blase steht im Satz dort, wo "soul" stehen würde.

Live-Element: Der Besucher wählt eine Sorte (Lollipop, Coconut, Marshmallow). Die Fläche wechselt auf das Farbpaar der Sorte und zeigt Tiegel, Schwamm und Ente dieser Sorte. Ohne JavaScript funktioniert die Auswahl über Radio-Inputs und CSS.

## Argument der Seite (Claim, Beweis)

1. Hero: Soapsister ist Duschmousse für Haut, Seele und Schwesterschaft. Beweis: der Claim als Poster-Satz mit Blase, ein Button zu den Sorten.
2. Sorten: Es gibt drei Sorten, jede mit eigenem Set aus Schwamm und Ente. Beweis: das Live-Element mit den CI-Farben.
3. Anwendung: Nehmen, aufschäumen, abspülen. Beweis: drei Vollbild-Panels mit je einem Verb.
4. Inhalt: 96 % natürliche Inhaltsstoffe, mit Aloe Vera und Mandelöl. Beweis: ein Absatz mit Bildwörtern.
5. Gründerin: Veronika Löwen, München. Beweis: Statement (Beispieltext, von Veronika zu liefern).
6. Fragen: Lieferung, Zahlung, Inhalt, Anwendung. Beweis: offene Fragen mit Antworten aus den Kundendaten.
7. Abschluss: 10 % auf die erste Bestellung gegen E-Mail (laut Angebot Klaviyo-Popup).
8. Footer: hello@soapsister.de als Display-Zeile.

## Bekannte Lücken (nicht erfinden)

- Verkaufspreise fehlen (VK offen). Die Seite zeigt keine Preise, bis sie geliefert sind.
- Kein Gründerinnen-Foto. Das Bubble-Gum-Girl ist ein KI-Moodbild und wird nicht als Veronika gezeigt.
- Bundles und Sets sind nicht definiert. Das Feelgood Set aus dem CI-Guide ist nur als Bildmotiv genutzt, nicht als Angebot.
- Versandkosten, Freigrenze, Retouren, AGB offen. Die FAQ nennt dazu nichts.
- Keine Bewertungen, keine Presse, keine Zahlen: kein Social Proof auf der Seite.
- Trade Gothic Cond. ist eine lizenzpflichtige Schrift, Lizenz und Webfont-Dateien liegen nicht vor. Bis dahin ein metrisch ähnlicher Ersatz.

## Nicht im Umfang

Produkt-, Kollektions- und Warenkorbseiten, Klaviyo, Passwortschutz, Tracking, Shopify-Anbindung. Das sind spätere Schritte aus den Next Steps von Fips.
