# Pokedex Baker Alaa Elddein

Ein responsiver Pokédex mit HTML, CSS und JavaScript. Die Oberfläche und die Pokémon-Namen sind auf Englisch.

## Start

Öffne [index.html](index.html) direkt im Browser oder starte die Datei mit **Live Server** in VS Code. Eine Installation ist nicht nötig.

Beim ersten Start ruft die App die ersten 20 Pokémon direkt von der PokéAPI ab. Sobald alle 20 Datensätze vorliegen, zeigt sie die Karten an. Für den ersten Start und für neue Daten brauchst du eine Internetverbindung.

## Bedienung

- Gib mindestens drei Buchstaben ein und drücke die Eingabetaste oder klicke auf die Lupe. Die Suche berücksichtigt auch noch nicht geladene Arten.
- Mit **Load more** lädst du bis zu 20 weitere Karten. Das **×** im Suchfeld stellt die bisher geladene Liste wieder her.
- Öffne eine Karte, um **Base stats**, **About** und **Evolution** anzusehen. Die Pfeile wechseln innerhalb der angezeigten Liste.
- Schließe die Detailansicht mit **Esc**, dem **×** oder einem Klick neben die Karte.

## Extras

Die Pfeiltasten wechseln zwischen Pokémon. Die Suche erkennt auch Schreibweisen wie `Flabébé` und `Nidoran♀`. Verzweigte Entwicklungen wie bei Eevee erscheinen nach Entwicklungsstufen gruppiert.

Die App lädt das vollständige Namensverzeichnis bei der ersten Suche und Entwicklungsketten beim Öffnen von **Evolution**.

## Zwischenspeicher

Die App speichert Kartendaten, Listen und Entwicklungsketten in `localStorage`. Jeder Eintrag gilt ab dem erfolgreichen Abruf für **24 Stunden**. Beim Neuladen bleiben die Daten erhalten. Lesen verlängert die Frist nicht. Abgelaufene oder beschädigte Einträge lädt die App beim nächsten Zugriff erneut.

Unter `pokedex:v1:pokemon/1/` findest du zum Beispiel die Daten von Bulbasaur. `expiresAt` gibt den Ablaufzeitpunkt in Millisekunden seit dem 1. Januar 1970 (UTC) an. Die App speichert nur die Bildadressen. Die Bilder selbst verwaltet der Browser.

Für wiederholte Tests empfiehlt sich dieselbe Live-Server-Adresse. Der Speicher gehört zur jeweiligen Website im verwendeten Browserprofil. Ist er gesperrt oder voll, nutzt die App den Arbeitsspeicher für den laufenden Seitenbesuch. Bei **Try again** ruft sie nur fehlende Daten erneut ab.

## Quellen

- [PokéAPI v2](https://pokeapi.co/v2/) liefert die Artenliste, Pokémon-Daten und Entwicklungsketten. [api.js](scripts/api.js) ruft die Daten ab und [cache.js](scripts/cache.js) verwaltet den Zwischenspeicher.
- Die Bilder stammen aus dem [PokéAPI-Sprites-Repository](https://github.com/PokeAPI/sprites). Das Projekt verwendet vorwiegend die HOME-Bilder.
- Die Schrift [Nunito](https://github.com/googlefonts/nunito) ist lokal eingebunden. Die [SIL Open Font License](assets/fonts/OFL.txt) liegt bei.
- Das Footer-Logo stammt aus den Kursmaterialien der Developer Akademie.
