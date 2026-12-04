# Veyrelo — karta ustaleń z raportu

Narzędzie tworzy kartę pytań dla osoby wykonującej diagnozę katalogu. Korzysta z pliku JSON zapisanego przez publiczne narzędzie Veyrelo. Oryginalny raport ma szczegóły i linie źródłowe. Karta pokazuje liczniki, grupy rozbieżności i gotowe pytania do ustalenia z klientem.

## Uruchomienie na Windows

Wymagany jest Node.js 22 lub nowszy. Otwórz PowerShell w katalogu zawierającym folder `veyrelo`. Wskaż odpowiedni typ i plik raportu JSON do 16 MiB. Polecenie wypisuje kartę na ekranie. Po dodaniu `--json` zwraca kody, liczniki oraz źródło kolejności pytań.

```powershell
node veyrelo/operator/cli.mjs woo 'kontrola-woocommerce.json'
node veyrelo/operator/cli.mjs shoper 'raport-shoper.json'
node veyrelo/operator/cli.mjs base 'raport-base.json'
```

Raporty pobierzesz z [kontroli WooCommerce](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/veyrelo/kontrola-importu/), [porównania Shoper](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/veyrelo/proba-xml-ceny-shoper/) lub [kontroli Base](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/veyrelo/kontrola-identyfikatorow/). W Shoperze w tym trybie wczytaj zapisany raport JSON. XML i opcjonalny CSV porównasz najpierw w przeglądarce.

## Opcjonalna kolejność pytań z Ollamy

Jeśli Ollama działa z zainstalowanym `qwen2.5:14b`, dodaj `--ollama`. Tryb jest opcjonalny, a pobranie kolejnego modelu jest zbędne na komputerze z tym modelem. Po wybraniu opcji program wysyła na `127.0.0.1:11434` typ platformy, kody kategorii, ich liczniki i stałe pytania. Wejściowe wiersze produktów, nazwy plików, ceny i kody SKU/EAN pozostają w źródłowym raporcie. Przekierowania są wyłączone. Czas na pojedynczą odpowiedź wynosi do 90 sekund.

```powershell
node veyrelo/operator/cli.mjs --ollama base 'raport-base.json'
```

Model może zaproponować wyłącznie kolejność istniejących pytań. Wszystkie pytania i ich liczniki zachowuje również przy braku Ollamy lub odrzuconej odpowiedzi. Przy mniej niż dwóch grupach program od razu używa kolejności z raportu. Przed przekazaniem karty sprawdź kolejność i szczegóły w źródłowym raporcie. [Format JSON w Ollamie](https://docs.ollama.com/capabilities/structured-outputs)

## Odtwórz piętnaście prób

Użyj nowej nazwy folderu, ponieważ polecenie chroni istniejące wyniki. Powstają cztery pliki na próbę, lista prób oraz zapis porównania z oczekiwanym wynikiem. W pięciu próbach Shoper wejścia JSON przedstawiają wpisy po odczytaniu XML, a dwa przypadki zawierają opcjonalny CSV. Jeden przypadek WooCommerce używa natywnych eksportów fikcyjnych wariantów ze sklepu testowego.

```powershell
node veyrelo/operator/replay.mjs 'proby-reguly'
node veyrelo/operator/replay.mjs --ollama 'proby-ollama'
node --test veyrelo/tests/operator.test.mjs
```

Zestaw wykorzystuje dane fikcyjne. [Zakres indywidualnej diagnozy](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/cloudcode-pilots/#diagnoza-katalogu)
