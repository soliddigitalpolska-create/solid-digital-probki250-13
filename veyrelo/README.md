# Veyrelo — narzędzia w przeglądarce

Narzędzia lokalne Veyrelo obejmują brief projektowy, analizę CSV, porównanie cen CSV, kontrolę cen po imporcie i kalkulator nakładu pracy. Dane wejściowe są przetwarzane lokalnie. Eksport i ponowne otwarcie plików są ręczne.

Uruchomienie testów: Node.js 22+; z tego katalogu `npm test`. Brak zależności npm. Strony są publikowane przez GitHub Pages.

CSV: wybrane reguły kontroli danych; to nie jest certyfikacja ani pełna walidacja Merchant Center. Cyfra kontrolna GTIN nie potwierdza przydzielenia numeru. Eksport nie uzupełnia danych produktowych.

Kalkulator: wartość uwolnionego czasu nie jest wpływem gotówki ani gwarancją oszczędności. Wyniki zależą od podanych założeń.

## Co sprawdzić przed importem

- **Importer odrzuca wiersze lub rozpoznaje złą cenę.** W [audytorze CSV](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/veyrelo/csv/) wczytaj plik UTF-8 albo wstaw fikcyjny przykład. Raport JSON wskazuje regułę i numer rekordu.
- **Nie wiadomo, czy produkt z arkusza istnieje już w Base.** W [kontroli identyfikatorów](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/veyrelo/kontrola-identyfikatorow/) porównaj dwa eksporty CSV po SKU i EAN. Dowiesz się, które kody już są w katalogu, wskazują różne rekordy lub się powtarzają.
- **Po imporcie znikają warianty WooCommerce.** W [raporcie próby importu wariantów](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/veyrelo/przyklad-csv/raport/#wynik-importu) sprawdź relację między polem `Parent` a SKU produktu nadrzędnego. Powtórz próbę na kopii testowej sklepu.
- **Trzeba porównać cennik dostawcy z cenami sklepu.** W [porównywarce cen](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/veyrelo/porownanie-cen/) wczytaj dwa pliki CSV UTF-8 z cenami regularnymi w PLN. Jeśli dostawca używa własnych SKU, spróbuj po EAN. Narzędzie pokazuje SKU sklepu, zmiany cen i wyjątki z numerami wierszy.
- **Dostawca daje osobne XML z ceną regularną i promocją.** W [próbie dla Shopera](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/veyrelo/proba-xml-ceny-shoper/#wynik) zmień datę i sprawdź, kiedy sprzeczne promocje wymagają decyzji. Możesz wczytać dwa XML o strukturze z przykładu i opcjonalny CSV z cenami bazowymi. Raport HTML lub JSON wskazuje wpisy źródłowe. [Pobierz trzy fikcyjne pliki z instrukcją i raportem](https://github.com/soliddigitalpolska-create/solid-digital-probki250-13/releases/tag/veyrelo-shoper-proba-2026-12-03).
- **Próbny import zakończony.** W [kontroli po imporcie](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/veyrelo/kontrola-importu/) porównaj eksport przed próbą, plik zmian (SKU i cena regularna) oraz nowy eksport z tej samej kopii sklepu. Pobierz pełny raport HTML lub JSON. Do odtworzenia wyniku są [trzy pliki z próby na pięciu produktach](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/veyrelo/aktualizacja-cen-po-ean/#kontrola-po-imporcie) i [eksport z 55 kolumnami](https://github.com/soliddigitalpolska-create/solid-digital-probki250-13/releases/tag/veyrelo-woo-szeroki-eksport-2026-12-03).

[Próba importu pięciu produktów do WooCommerce](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/veyrelo/maly-import-woocommerce/) zawiera ZIP z plikiem wejściowym, plikiem przygotowanym do importu i wynikiem z kopii testowej.

[Diagnoza katalogu](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/cloudcode-pilots/#diagnoza-katalogu) obejmuje dwa pliki CSV lub XML i próbkę do 10 produktów. Wstępna cena to **150 zł netto**, a termin to **jeden dzień roboczy** od otrzymania próbki i uzgodnienia zakresu. Do pierwszego zapytania wystarczą platforma, format plików i opis problemu.

**English** · [Compare prices by SKU or GTIN](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/veyrelo/porownanie-cen/en/) in two UTF-8 CSV files. The comparison works in your browser and supports Polish zloty (PLN). Try the built-in examples, then download the differences and exceptions as HTML or JSON.
After a test import, [verify the price changes and other exported fields](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/veyrelo/kontrola-importu/en/) with two store exports and your price plan. [Download the two documented WooCommerce trials](https://github.com/soliddigitalpolska-create/solid-digital-probki250-13/releases/tag/veyrelo-woo-kontrola-importu-2026-12-03).

### Dopasowanie po EAN

1. Z eksportu sklepu potrzebne są jego SKU, cena regularna i jeden identyfikator EAN / GTIN. Z cennika dostawcy wystarczy cena regularna i wspólny EAN / GTIN.
2. Wybierz **EAN / GTIN**. Narzędzie sprawdza długość i cyfrę kontrolną, po czym dopasowuje poprawne numery w 14-cyfrowym zapisie GS1. Oryginalny zapis numeru i SKU sklepu pozostają w raporcie.
3. Rozstrzygnij duplikaty EAN, powtórzone SKU i rozbieżności przed aktualizacją. Pobierz pełny raport JSON albo próbkę WooCommerce z maksymalnie pięcioma zmienionymi cenami. Próbka zawiera kolumny `SKU` i `Regular price`. Przetestuj aktualizację istniejących produktów na kopii sklepu.

Skrócony kod UPC-E podaj w pełnym zapisie GTIN-12. Osiem cyfr może oznaczać także EAN-8. Gdy źródło potwierdza ten format, użyj nagłówka `EAN-8` lub `GTIN-8`.

Przy dopasowaniu po SKU, jeśli każdy plik ma jedną kolumnę EAN / GTIN, różne poprawne kody dla wspólnego SKU trafiają do wyjaśnienia. Przykład to ten sam kod magazynowy dla sztuki i dla kartonu. Jeśli plik podaje walutę w kolumnie `Currency` lub `Waluta`, jawna waluta inna niż PLN również trafia do wyjaśnienia.

Dodaj do eksportu WooCommerce `Sale price` albo `Cena promocyjna`, żeby porównywarka mogła odłożyć zmianę, która mogłaby wyczyścić zapisaną promocję. [Próba w WooCommerce 11.3.1](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/veyrelo/aktualizacja-cen-woocommerce/#promocja-a-cena-regularna) pokazuje zachowanie przy nowej cenie regularnej wyższej od 79 zł, równej 79 zł i niższej.

[Pobierz dwa fikcyjne cenniki, próbkę CSV i wynik importu w WooCommerce](https://github.com/soliddigitalpolska-create/solid-digital-probki250-13/releases/tag/veyrelo-ean-wariant-2026-12-03). Test zaktualizował wariant `000101` i potwierdził jego ID, relację z produktem głównym oraz stan magazynowy.

[Instrukcja aktualizacji cen WooCommerce po EAN](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/veyrelo/aktualizacja-cen-po-ean/) pokazuje przygotowanie obu plików oraz kroki próbnej aktualizacji.

[Próba z duplikatem EAN](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/veyrelo/aktualizacja-cen-po-ean/#duplikat-ean) zawiera trzy pliki do pobrania. Po wyjaśnieniu, czy cena dotyczy sztuki czy kartonu, w próbce pojawia się trzecia zmiana. Pełny raport przeglądarkowy można pobrać w HTML lub JSON.

### Porównanie w terminalu

[Pobierz samodzielny ZIP porównywarki](https://github.com/soliddigitalpolska-create/solid-digital-probki250-13/releases/tag/veyrelo-cli-1.2.3-2026-12-03) z instrukcją, testami i fikcyjnymi plikami. Możesz także użyć polecenia z katalogu głównego repozytorium. Wymaga Node.js 22 lub nowszego.

```text
node veyrelo/porownanie-cen/cli.mjs --match gtin eksport-sklepu.csv cennik-dostawcy.csv
node veyrelo/porownanie-cen/cli.mjs --match gtin --format html --output raport.html eksport-sklepu.csv cennik-dostawcy.csv
node veyrelo/porownanie-cen/cli.mjs --match gtin --format woo-sample --output proba-woo.csv eksport-sklepu.csv cennik-dostawcy.csv
```

Wynik trafia na standardowe wyjście. Opcja `--output` zapisuje nowy plik UTF-8 i chroni istniejące pliki przed nadpisaniem. `--match sku` jest trybem domyślnym, a `--lang en` włącza angielskie komunikaty. `--format woo-sample` zwraca maksymalnie pięć wierszy zmian. Przy braku zmian polecenie kończy się błędem bez pliku próbki. Raport JSON pozostaje dostępny również przy braku zmian.

[Zapis identyfikatorów w GS1](https://ref.gs1.org/standards/genspecs/23.0.0/#page=30) · [Dopasowanie przy aktualizacji produktów w WooCommerce](https://woocommerce.com/document/product-csv-importer-exporter/#update-existing-products)

### Karta ustaleń do diagnozy

Pobrany raport WooCommerce, Shoper lub Base można zamienić w kartę ustaleń z liczbą rozbieżności i listą pytań. [Instrukcja, tryb lokalny Ollamy i 15 prób do odtworzenia](operator/README.md).

[Pobierz kod, instrukcję i gotowe wyniki piętnastu prób](https://github.com/soliddigitalpolska-create/solid-digital-probki250-13/releases/tag/veyrelo-karta-ustalen-2026-12-04).

## Funkcje briefu, podstawowego audytu CSV i kalkulatora

- **B01** Scenariusze briefu: ceny, integracje i raporty
- **B02** Mierzalne kryteria odbioru
- **B03** Zależności i ograniczenia procesu
- **B04** Jawne wyłączenia zakresu
- **B05** Lista materiałów do rozpoczęcia prac
- **B06** Budżet i termin jako opcjonalne ograniczenia
- **B07** Kontrola kompletności i braków briefu
- **B08** Eksport briefu do Markdown
- **B09** Eksport wersjonowanego JSON
- **B10** Lokalne wznowienie briefu z JSON
- **C01** Rozpoznawanie separatora CSV z ręcznym wyborem
- **C02** Obsługa cudzysłowów, wielu linii i BOM UTF-8
- **C03** Podgląd danych i profilowanie kolumn
- **C04** Mapowanie i kontrola wymaganych pól
- **C05** Wykrywanie powtórzonych identyfikatorów SKU
- **C06** Kontrola długości i sumy kontrolnej GTIN
- **C07** Walidacja cen i niejednoznacznych separatorów
- **C08** Kontrola składni adresów HTTP/HTTPS
- **C09** Podgląd bezpiecznych porządków i eksport CSV
- **C10** Raport błędów z numerami rekordów do JSON
- **K01** Obciążenie pracą w minutach, powtórzeniach i dniach
- **K02** Trzy scenariusze ograniczenia pracy
- **K03** Wartość uwolnionego czasu z kosztem utrzymania
- **K04** Próg pokrycia kosztu wdrożenia
- **K05** Eksport notatki decyzyjnej z założeniami

## Materiały odniesienia

- [GS1 US — cyfra kontrolna](https://www.help.gs1us.org/check-digit-calculator)
- [OWASP — ryzyko formuł w CSV](https://community.owasp.org/attacks/CSV_Injection)
