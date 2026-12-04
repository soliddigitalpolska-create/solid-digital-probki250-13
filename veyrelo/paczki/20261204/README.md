# Veyrelo — przenośne porównanie cen CSV

Bezpłatne narzędzie CloudCode Studio. Porównuje dwie listy cen po SKU lub EAN/GTIN. Wyjątki wymagają decyzji użytkownika; raport nie zmienia cen w sklepie.

## Najprostszy start

Otwórz wersję online bez konta: https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/veyrelo/porownanie-cen/

## Uruchomienie lokalne

Wymagany jest Python 3. Wypakuj ZIP. W folderze tej instrukcji otwórz terminal i uruchom:

    python -m http.server 8765 --bind 127.0.0.1 --directory app

W przeglądarce otwórz http://127.0.0.1:8765/veyrelo/porownanie-cen/ . Zostaw terminal otwarty podczas pracy; Ctrl+C kończy serwer. Nie otwieraj index.html podwójnym kliknięciem — moduły wymagają lokalnego HTTP. Wersja EN: dodaj en/ na końcu adresu. Serwer udostępnia tylko aplikację na tym komputerze. CSV są odczytywane przez przeglądarkę.

## Sprawdź dołączone dane fikcyjne

Wybierz klucz SKU. Jako Eksport sklepu dodaj przyklady/sklep.csv, jako Cennik dostawcy — przyklady/dostawca.csv. Kliknij Porównaj pliki. SKU 000001 ma zmianę 19,90 → 24,90 zł. SKU 000002 ma dwa wpisy dostawcy z różnymi cenami i wymaga wyjaśnienia. Raport JSON/HTML możesz pobrać z aplikacji. Wbudowany przycisk przykładu z EAN pokazuje drugi tryb. Przy własnych plikach zachowaj zera kodów, potwierdź walutę i porównywany rodzaj ceny. Limity są opisane przy formularzu.

Pakiet zawiera aplikację porównania, nie całe portfolio. Pozostałe strony są dostępne online; ich adresy rozpoczynają się od https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/ .

## Potrzebujesz dostosowania lub przygotowania importu?

Napisz przez https://useme.com/pl/roles/contractor/cloudcode-studio,633782/ . Podaj formaty źródłowe, liczbę pozycji i oczekiwany wynik. Zakres, cenę i termin płatnej pracy uzgadniamy przed rozpoczęciem. Nie wysyłaj haseł ani danych klientów w próbce.

Kod: https://github.com/soliddigitalpolska-create/solid-digital-probki250-13 . Migawka źródła: 561f91650d86849cb82f3e07b95ede6761a3aca6. Moduły JS i CSS są zgodne bajt w bajt z tym commitem. W HTML linki do stron poza paczką kierują do wersji online. sha256.json zawiera sumy plików paczki i opis zmiany nawigacji. verify.json opisuje kontrolę paczki. Pakiet nie pobiera ani nie instaluje dodatkowego oprogramowania.
