# Solid Digital — autorskie próbki portfolio

Publiczne narzędzia Veyrelo oraz demonstracje CloudCode Studio. Zobacz, jak przygotowujemy dane przed importem do sklepu. W przykładach znajdziesz fikcyjne pliki wejściowe, raporty i wyniki prób na środowisku testowym.

**[Otwórz portfolio w GitHub Pages](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/)**

## Mały płatny etap — kontrola dwóch cenników

[Zobacz zakres, fikcyjny przykład i zapytaj przez Useme](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/veyrelo/sprawdzenie-cennikow/). 500 zł netto faktury (615 zł brutto przy VAT23%), dwa CSV UTF-8 do1000 wierszy każdy, SKU, raport HTML/JSON i omówienie do20 wyjątków, jedna runda uwag. Termin24h od uzgodnionego startu, kompletu danych i finansowania Useme. Bez importu do sklepu. Narzędzie do samodzielnego porównania pozostaje darmowe.

## Veyrelo w praktyce

Veyrelo pomaga sprawdzić dane produktowe przed importem do sklepu. Tester CSV działa w przeglądarce i obrabia plik lokalnie. Poniższe przykłady pokazują konkretne pliki wejściowe i wyniki.

| Zadanie | Próbka lub narzędzie |
| --- | --- |
| Znajdź duplikaty SKU, błędne ceny i braki przed importem | [Otwórz tester CSV](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/veyrelo/csv/) i wybierz **Wstaw fikcyjny przykład** |
| Przygotuj pierwszy plik WooCommerce | [Zobacz próbę importu pięciu produktów](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/veyrelo/maly-import-woocommerce/) i pobierz ZIP z wynikiem |
| Porównaj ceny dostawcy z cenami WooCommerce | [Uruchom przykład na 3 000 wierszy](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/veyrelo/porownanie-cen/) lub [zobacz wynik w WooCommerce](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/veyrelo/aktualizacja-cen-woocommerce/) |
| Wykryj zmiany po próbnym imporcie WooCommerce | [Porównaj eksporty przed i po](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/veyrelo/kontrola-importu/) lub [otwórz wersję angielską](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/veyrelo/kontrola-importu/en/) |
| Ustal SKU sklepu, gdy dostawca podaje EAN | [Pobierz pliki i wynik aktualizacji wariantu](https://github.com/soliddigitalpolska-create/solid-digital-probki250-13/releases/tag/veyrelo-ean-wariant-2026-12-03) |
| Sprawdź promocje i ceny bazowe Shopera | [Porównaj dwa XML i opcjonalny eksport CSV sklepu](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/veyrelo/proba-xml-ceny-shoper/) |
| Wykryj zduplikowane kody przed importem do Base | [Porównaj SKU i EAN z arkusza oraz eksportu katalogu](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/veyrelo/kontrola-identyfikatorow/) |

[Dokumentacja i testy Veyrelo](veyrelo/README.md) · [Zapytania o dostosowanie lub wdrożenie przez CloudCode Studio](https://useme.com/pl/roles/contractor/cloudcode-studio,633782/)

[Zadaj publiczne pytanie o Veyrelo na GitHubie](https://github.com/soliddigitalpolska-create/soliddigitalpolska-create/issues/new/choose).

Masz próbkę CSV lub XML do indywidualnego sprawdzenia? [Diagnoza do 10 produktów](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/cloudcode-pilots/#diagnoza-katalogu) obejmuje dopasowanie SKU i listę rozbieżności. Wstępna cena to 150 zł netto.

[Pobierz paczkę z testu cen WooCommerce](https://github.com/soliddigitalpolska-create/solid-digital-probki250-13/releases/tag/veyrelo-ceny-przyklad-2026-12-03). Wydanie zawiera dwa przykładowe cenniki, raport i wynik importu w sklepie testowym.

## Najnowsze materiały

**04.12.2026** · [Karta ustaleń i 15 prób katalogu](https://github.com/soliddigitalpolska-create/solid-digital-probki250-13/releases/tag/veyrelo-karta-ustalen-2026-12-04). Po pięć dla WooCommerce, Shoper i Base. Każdy przypadek ma dane wejściowe, raporty HTML i JSON oraz pytania do wyjaśnienia.

**03.12.2026** · Nowe paczki do sprawdzenia lokalnie

- [Porównywarka cen SKU i EAN do terminala 1.2.3](https://github.com/soliddigitalpolska-create/solid-digital-probki250-13/releases/tag/veyrelo-cli-1.2.3-2026-12-03) z kontrolą zapisanych cen promocyjnych i raportem HTML lub JSON
- [Próbka diagnozy cen Shoper](https://github.com/soliddigitalpolska-create/solid-digital-probki250-13/releases/tag/veyrelo-shoper-proba-2026-12-03) z trzema fikcyjnymi plikami, raportami i instrukcją
- [Dwie próby kontroli po imporcie do WooCommerce](https://github.com/soliddigitalpolska-create/solid-digital-probki250-13/releases/tag/veyrelo-woo-kontrola-importu-2026-12-03) z natywnymi eksportami i instrukcją PL/EN
- [Kontrola kodów przed importem do Base](https://github.com/soliddigitalpolska-create/solid-digital-probki250-13/releases/tag/veyrelo-base-kontrola-kodow-2026-12-03) z dwoma fikcyjnymi CSV, raportami i instrukcją
- [Próba importu cen WooCommerce](https://github.com/soliddigitalpolska-create/solid-digital-probki250-13/releases/tag/veyrelo-woo-sku-gtin-proba-2026-12-03) z dowodami obsługi duplikatu EAN i pustego SKU
- [Kontrola checkoutu i eksportu](https://github.com/soliddigitalpolska-create/solid-digital-probki250-13/releases/tag/cloudcode-checkout-qa-1.1-2026-12-03) z sześcioma fikcyjnymi scenariuszami i 24 testami
- [Kalkulator trzech reguł promocji 1.1](https://github.com/soliddigitalpolska-create/solid-digital-probki250-13/releases/tag/cloudcode-promocje-qa-1.1-2026-12-03) z instrukcją i 18 testami

**22.11.2026 — trzy nowe, przetestowane demonstracje**

- [Krótkie portfolio CloudCode Studio](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/cloudcode-pilots/)
- [Autorski baner i roll-up: dwie palety, marginesy i eksport SVG](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/cloudcode-pilots/moto-baner-rollup-20261122/)
- [Film produktowy 15 s: własny model 3D, kamera, napisy i audio](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/cloudcode-pilots/product-motion-20261122/)
- [Kontrola checkoutu i eksportu: kaucja, waluta, duplikaty, 20 testów](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/cloudcode-pilots/checkout-reconcile-20261122/)

Wszystkie to autorskie demonstracje na fikcyjnych danych, nie wdrożenia klientów. Kontrola checkoutu nie potwierdza wpłat w bramce; film nie przedstawia rzeczywistego produktu klienta. Kontakt i rozliczenie zleceń Useme pozostają na platformie.

**25.10.2026 — 10 interaktywnych porównań „przed i po wdrożeniu”** (firmy fikcyjne Alfa/Beta/Gamma, wynik liczony z wpisanych liczb):

- [Lista wszystkich 10](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/porownania-b2b-25-10-2026/)
- [Ręczne ofertowanie vs generator PDF](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/porownania-b2b-25-10-2026/ofertowanie-reczne-vs-generator-pdf/)
- [Surowy model AI vs lokalne AI z walidatorem](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/porownania-b2b-25-10-2026/surowe-ai-vs-lokalne-ai-z-walidatorem/)
- [Zapisy telefoniczne vs rezerwacje online](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/porownania-b2b-25-10-2026/zapisy-telefoniczne-vs-rezerwacje-online/)
- [Ręczne stany sklepu vs integracja](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/porownania-b2b-25-10-2026/stany-reczne-vs-integracja-dwukierunkowa/)
- [Rozproszone arkusze vs panel KPI](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/porownania-b2b-25-10-2026/arkusze-vs-panel-kpi/)
- [Wizytówka WWW vs konfigurator wyceny](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/porownania-b2b-25-10-2026/wizytowka-vs-konfigurator-wyceny/)
- [Tłumaczenie surowe vs słownik i korekta](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/porownania-b2b-25-10-2026/tlumaczenie-surowe-vs-slownik-terminologii/)
- [Ręczne faktury vs obieg dokumentów](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/porownania-b2b-25-10-2026/faktury-reczne-vs-obieg-dokumentow/)
- [Porzucone koszyki: bez analityki vs odzyskiwanie](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/porownania-b2b-25-10-2026/porzucone-koszyki-odzyskiwanie/)
- [Wdrożenie bez etapów vs model 30/40/30](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/porownania-b2b-25-10-2026/wdrozenie-bez-etapow-vs-30-40-30/)

**25.10.2026 — 36 makiet do otwartych ofert, które miały dotąd tylko hub branżowy** (dane fikcyjne Alfa/Beta/Gamma, symulator, moduły z ceną i Kalkulator Etapu 1):

- [Specjalista AI: pakiet 20 godzin z listą rezultatów](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala4/specjalista-ai-pakiet-20h/)
- [Strona firmowa white label: 5 podstron z SEO na stronie](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala4/white-label-strona-5-podstron/)
- [CRM rezerwacji wycieczek szkolnych z Kalendarzem Google](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala4/crm-rezerwacje-wycieczek-szkolnych/)
- [Kontrola faktur inwestycji i prognoza przepływów z Excela](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala4/kontrola-faktur-inwestycji/)
- [48 kart pracy dla przedszkolaków i klas 1–3](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala4/karty-pracy-przedszkole-klasy-1-3/)
- [Redesign aplikacji Nuxt 3 i Laravel: płatny etap próbny](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala4/redesign-nuxt-laravel-etap-probny/)
- [Wdrożenie gotowego projektu w motywie WordPress](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala4/wdrozenie-projektu-wordpress-motyw/)
- [Redakcyjna strona z blogiem na WordPressie, grafiki social i wizytówka](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala4/strona-redakcyjna-blog-wordpress/)
- [Model 3D fotela, pięć renderów produktowych i GLB na stronę](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala4/model-3d-fotela-rendery/)
- [Koncepcja 3D budki akustycznej 120 × 120 × 220 cm](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala4/budka-akustyczna-koncepcja-3d/)
- [Aplikacja na smartfon: kolejka donate, dźwięk według kwoty i lektor](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala4/aplikacja-donate-lektor/)
- [Audyt tekstów i konwersji sklepu beauty na Shopify](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala4/teksty-konwersji-sklep-beauty/)
- [Seria 10 grafik dla marki zapachowej z prawdziwym flakonem](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala4/grafiki-marka-zapachowa/)
- [Opieka nad wielojęzycznym WordPressem: 12 godzin miesięcznie](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala4/opieka-wordpress-wielojezyczny/)
- [Facebook i Instagram dla auto detailingu z kampanią zimową](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala4/social-media-auto-detailing/)
- [One page white label na WordPressie: do 8 sekcji](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala4/white-label-one-page-wordpress/)
- [Google Ads i Meta Ads dla sklepu WooCommerce: pierwszy miesiąc](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala4/google-ads-meta-ads-sklep/)
- [Wprowadzenie 100 produktów na Allegro z szablonem opisu](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala4/allegro-100-produktow/)
- [Pakiet 8 rolek z nagrań ekranu i voice-overów](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala4/osiem-rolek-nagrania-ekranu/)
- [Nowa odsłona wizualna marki meblowej na Instagramie](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala4/nowa-odslona-marki-meblowej/)
- [Koncepcja stylistyczna domu 180 m² z moodboardem i paletą](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala4/koncepcja-stylistyczna-domu/)
- [Wklejenie gotowego HTML do około 500 kart produktów w IdoSell](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala4/idosell-opisy-html-500-kart/)
- [Email marketing dla sklepu: pierwszy miesiąc](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala4/email-marketing-sklep-miesiac/)
- [Opisy nieruchomości premium z materiałów EN i publikacja w CMS](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala4/nieruchomosci-premium-opisy-en-pl/)
- [Skoroszyt Excel: projekty, pracownicy, koszty i dashboard](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala4/skoroszyt-excel-projekty-koszty/)
- [Pięć wizualizacji hali 800 m² z rysunków](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala4/wizualizacja-hali-800-m2/)
- [Montaż odcinka YouTube o wspólnotach energetycznych](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala4/montaz-odcinka-youtube-energia/)
- [Wizualizacja wnętrza do 25 m²: dwa ujęcia 4K](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala4/wizualizacja-wnetrza-25-m2/)
- [Projekt graficzny landing page’a: OZE i finansowanie](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala4/landing-oze-finansowanie/)
- [Cztery rolki sportowe 45–60 sekund](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala4/cztery-rolki-sportowe/)
- [Testy gry lub aplikacji w przeglądarce: 15 scenariuszy](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala4/testy-gry-przegladarkowej/)
- [Makieta landing page’a premium e-commerce: desktop i mobile](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala4/makieta-landing-premium-ecommerce/)
- [Zestaw modułów A+ na Amazon dla jednego produktu](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala4/moduly-a-plus-amazon/)
- [Przebudowa strony biura: ubezpieczenia, wyjazdy i wizy](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala4/przebudowa-strony-biura-uslug/)
- [Postać 2D jako czysty wektor z nazwanymi grupami](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala4/postac-2d-wektor-warstwy/)
- [Grafiki social i plakat dla targów rękodzieła](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala4/grafiki-targi-rekodziela/)

**25.10.2026 — 15 makiet pod nowe zlecenia z mniejszą konkurencją (drugi nabór)** (dane fikcyjne Alfa/Beta/Gamma, symulator, moduły z ceną i Kalkulator Etapu 1):

- [Lista wszystkich 15](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-fala2/)
- [Gra FPS w Unity: ekwipunek, podnoszenie przedmiotów i przerywniki w stylu graphic novel](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-fala2/unity-fps-ekwipunek-przerywniki/)
- [Aktualizacja szablonu Comarch e-Sklep z zachowaniem modyfikacji i integracji z magazynem](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-fala2/comarch-esklep-aktualizacja-szablonu/)
- [Badanie dostępności WCAG 2.2 platformy e-learning z autorskim motywem i wtyczkami](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-fala2/audyt-wcag-platformy-elearning/)
- [Bot MQL5 na MetaTrader 5: przegląd kodu, backtesty i plan optymalizacji](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-fala2/mql5-przeglad-bota-backtesty/)
- [Audyt sklepu B2B na IdoSell: konfiguracja, checkout, wydajność, SEO i analityka](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-fala2/audyt-sklepu-b2b-idosell/)
- [Moduł aukcji transportowych i czatu w platformie ASP.NET Core](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-fala2/aspnet-aukcje-transportowe-czat/)
- [YetiForce CRM 7: diagnoza błędów, automatyzacje i porządek w integracjach REST](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-fala2/yetiforce-crm-naprawa-automatyzacje/)
- [Microsoft 365 uporządkowany zdalnie: Outlook, skrzynki, OneDrive, SharePoint i asystent AI](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-fala2/microsoft-365-outlook-ai/)
- [Audyt CRO i UX strony kancelarii: ścieżka do kontaktu, wersja mobilna i rekomendacje](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-fala2/audyt-cro-ux-strona-kancelarii/)
- [Przejęcie strefy DNS bez przerwy w poczcie Google Workspace](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-fala2/dns-google-workspace-bez-utraty-poczty/)
- [Opieka nad serwerami wirtualnymi w chmurze: inwentaryzacja, monitoring, kaskadowy backup i dostęp](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-fala2/opieka-serwery-chmura/)
- [Sklep PrestaShop od podstaw: konfiguracja, szablon, płatności, import produktów](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-fala2/sklep-prestashop-od-podstaw/)
- [Aplikacja szkoły językowej dla dzieci: maskotka, punkty, minigry i panel nauczyciela](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-fala2/aplikacja-dla-dzieci-grywalizacja/)
- [Strona firmowa z panelem B2B, integracją Subiekt nexo PRO, marketplace i kurierami](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-fala2/strona-b2b-subiekt-nexo/)
- [MVP aplikacji marketplace na Androida i iOS w budżecie do 15 000 zł](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-fala2/mvp-aplikacja-marketplace/)

**25.10.2026 — 28 makiet do otwartych ofert z miejsc 72–103** (zastępują karty planu i szybkie wznowienia):

- [Książka dziecięca z ilustracjami AI: audyt i poprawki wzorcowe](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala3/ksiazka-dziecieca-ai-audyt/)
- [Rebranding pizzerii: nowe logo i karta menu w jednym stylu](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala3/logo-pizzerii-menu/)
- [Film reklamowy w premium looku z kilku zdjęć produktu](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala3/film-reklamowy-premium-ze-zdjec/)
- [Wsparcie SEO czterech marek: dobór portali i optymalizacja artykułów](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala3/seo-cztery-marki-link-building/)
- [Redakcja opisów podstron kancelarii podatkowej pod marketing i SEO](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala3/redakcja-opisow-kancelarii-podatkowej/)
- [Strona firmy z przeglądem UX i prostym CMS](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala3/strona-ux-prosty-cms/)
- [Art direction social mediów perfumerii niszowej](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala3/art-direction-perfumeria/)
- [Fotorealistyczne aranżacje wnętrz z AI: pakiet 10 zdjęć](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala3/aranzacje-wnetrz-ai-10-zdjec/)
- [Audyt Google Ads i przyczyny spadku sprzedaży sklepu](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala3/audyt-google-ads-spadek-sprzedazy/)
- [Miesięczne raporty finansowe trzech jednostek produkcyjnych](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala3/raporty-finansowe-jednostek/)
- [Poprawa koszyka i procesu zamówienia w PrestaShop](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala3/prestashop-poprawa-koszyka/)
- [Konwersja zakupu WooCommerce → Google Ads po stronie serwera](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala3/woocommerce-google-ads-konwersja-serwer/)
- [Manualne testy QA aplikacji webowych i mobilnych](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala3/testy-qa-aplikacji/)
- [Asystentura zarządu z AI: szkice, podsumowania i priorytety](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala3/asystentura-zarzadu-ai/)
- [Integracja WooCommerce z Subiektem: koszt przesyłki w dokumencie](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala3/subiekt-woocommerce-koszt-przesylki/)
- [Teaser osobistego filmu dokumentalnego](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala3/teaser-filmu-dokumentalnego/)
- [Wystawienie produktów na Bol.com i Home24 przez Base](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala3/bol-home24-base/)
- [Projekt oklejenia samochodu dostawczego: dwa warianty i pliki produkcyjne](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala3/oklejenie-auta-dostawczego/)
- [E-book pod klucz: temat, tekst, skład i automatyczna sprzedaż](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala3/ebook-pod-klucz-sprzedaz/)
- [Strona spółki z sektora finansowego z archiwum relacji inwestorskich](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala3/strona-spolki-finansowej-relacje-inwestorskie/)
- [Podmiana logo na ruchomym obiekcie w gotowym filmie](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala3/podmiana-logo-w-filmie/)
- [Montaż kanału eksperckiego o finansach i kredytach](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala3/montaz-youtube-finanse-kredyty/)
- [Marketing firmy schodów na zamówienie w Wielkiej Brytanii](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala3/marketing-schody-uk/)
- [Publikowanie ogłoszeń w grupach mieszkańców zgodnie z regulaminami](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala3/posty-grupy-mieszkancow/)
- [Montaż 15–20 rolek miesięcznie z edytowalnymi plikami](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala3/montaz-rolek-15-20-miesiecznie/)
- [Pięciostronicowa strona firmy usługowej w WordPress](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala3/strona-firmy-uslugowej-wordpress/)
- [Książeczka kuponowa premium 120 × 70 mm z uszlachetnieniami](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala3/ksiazeczka-kuponowa-premium/)
- [Explainer video platformy do nauki języka](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala3/explainer-platforma-jezykowa/)

**25.10.2026 — 20 makiet pod nowe, publiczne zlecenia** (oferta jeszcze niezłożona; dane fikcyjne Alfa/Beta/Gamma, symulator, moduły z ceną i Kalkulator Etapu 1):

- [Lista wszystkich 20](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-2026/)
- [Zapytania ze strony: źródło, klasyfikacja AI i przekierowanie w n8n](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-2026/n8n-zapytania-ze-strony/)
- [Aplikacja rozliczeniowa dla sieci restauracji: sprzedaż, magazyn, KSeF i straty](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-2026/rozliczenia-gastronomia-8-lokali/)
- [Masowa edycja ofert Allegro przez oficjalne API](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-2026/allegro-api-masowe-oferty/)
- [Konfigurator 3D szaf vendingowych w przeglądarce](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-2026/konfigurator-3d-szafy-vending/)
- [Flipy i podnajem: ClickUp, komunikator, Dysk i asystent AI w jednym obiegu](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-2026/nieruchomosci-clickup-komunikator-ai/)
- [PWA dla muzyków: profile, karty z dopasowaniem i czat w czasie rzeczywistym](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-2026/pwa-networking-muzykow/)
- [Marketplace B2B w FlutterFlow: Firestore, reguły ról i logika transakcji](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-2026/flutterflow-marketplace-b2b-firebase/)
- [WooCommerce: błąd krytyczny po aktualizacji PHP 7.4](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-2026/woocommerce-aktualizacja-php/)
- [Wolne podstrony na telefonie mimo dobrego wyniku strony głównej](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-2026/predkosc-mobile-podstron/)
- [Strona agencji nieruchomości z gotowego projektu: oferty dodawane samodzielnie](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-2026/strona-agencji-nieruchomosci-z-projektu/)
- [Serwis zamówień personalizowanych piosenek: historia, okazja, styl i płatność](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-2026/zamowienia-personalizowanych-piosenek/)
- [Marketplace usług z terminami: partnerzy, rezerwacje, płatności i prowizje](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-2026/marketplace-uslug-z-terminami/)
- [Strona agencji nieruchomości w Elementorze: ciemne tło, wideo i jasne napisy](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-2026/agencja-nieruchomosci-ciemny-motyw-wideo/)
- [Strona inwestycji mieszkaniowej: katalog lokali, historia cen i raport do dane.gov.pl](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-2026/strona-inwestycji-katalog-mieszkan/)
- [wFirma, Base, Allegro i InPost: zamówienia, etykiety, KSeF i magazyn z kompletacją](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-2026/wfirma-base-allegro-inpost-ksef/)
- [Skład poradnika na 270 stron: druk, EPUB i PDF](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-2026/sklad-poradnika-270-stron-ebook/)
- [Poranny raport Meta Ads i WooCommerce gotowy przed 7:00 bez przepisywania](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-2026/raport-meta-ads-woocommerce-arkusz/)
- [Opisy kategorii opon: poprawne parametry, frazy i jeden standard](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-2026/opisy-kategorii-opon/)
- [Platforma B2B na Magento 2: cenniki grup, weryfikacja firm i limity kredytowe](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-2026/magento-2-b2b-wdrozenie/)
- [Home Assistant: monitoring PV, trzech zbiorników CWU i grzałek na jednym panelu](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/nowe-zlecenia-25-10-2026/home-assistant-pv-cwu-dashboard/)

**25.10.2026 — 21 makiet do otwartych ofert z miejsc 51–71** (zastępują karty planu):

- [Tłumaczenie fragmentu książki z angielskiego: próbka stylu, słownik decyzji i redakcja](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala2/tlumaczenie-fragmentu-ksiazki/)
- [Logo pracowni warsztatów artystycznych: trzy kierunki i komplet plików](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala2/logo-pracownia-warsztatow/)
- [Dwie ścianki tekstylne i dwa roll-upy z gotowego key visual](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala2/scianki-rollupy-konferencja/)
- [Bajka gotowa do publikacji w Amazon KDP: wnętrze i okładka z grzbietem](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala2/bajka-amazon-kdp/)
- [Strona wizytówka na Wix: pięć podstron i samodzielna edycja](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala2/wizytowka-wix-piec-podstron/)
- [Krótki spot B2B: jedna korzyść w 15–30 sekund i trzy formaty](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala2/spot-reklamowy-b2b/)
- [Montaż filmów o inwestowaniu: plansze liczb, wykresy i stały rytm](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala2/montaz-filmow-inwestowanie/)
- [Marketing automation: audyt bazy, segmenty ze scoringiem i cykl nurturingowy](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala2/marketing-automation-segmenty/)
- [Start portalu ogłoszeń motoryzacyjnych: najpierw sprzedawcy, potem kupujący](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala2/promocja-portalu-ogloszen-moto/)
- [Stała opieka nad dwoma sklepami WooCommerce: przejęcie, audyt i aktualizacje na kopii](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala2/opieka-dwa-sklepy-woocommerce/)
- [Pilna naprawa WordPress: blokada połączeń, aktualizacje i szybkość](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala2/naprawa-wordpress-blokada-polaczen/)
- [TikTok Ads dla sklepu: struktura kampanii, hooki UGC i raport ROAS](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala2/tiktok-ads-sklep/)
- [Instagram firmy: kalendarz miesiąca, szablony postów i rolki](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala2/instagram-firmy-plan-miesiaca/)
- [Rolki edukacyjne biura rachunkowego z akceptacją merytoryczną](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala2/rolki-biuro-rachunkowe/)
- [Arkusz CRM odblokowany: archiwum komentarzy bez utraty historii](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala2/arkusz-crm-limit-komentarzy/)
- [Stały montaż rolek i filmów YouTube: szablon, rytm i czytelne nagrania ekranu](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala2/montaz-rolek-youtube-marketer/)
- [Aplikacja webowa: lista funkcji pierwszej wersji i prototyp ekranów](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala2/aplikacja-webowa-pierwsza-wersja/)
- [Migracja WordPress na nową domenę bez utraty pozycji](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala2/migracja-wordpress-nowa-domena/)
- [Audyt CTR trzech sklepów: strony z potencjałem, nowe tytuły i pomiar](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala2/audyt-ctr-trzech-sklepow/)
- [Teksty blogowe po angielsku dla branży telekomunikacyjnej](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala2/blog-en-telekomunikacja/)
- [Ultralekka strona marki osobistej z wynikiem Lighthouse 95+](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-fala2/ultralekka-strona-marki-osobistej/)

**25.10.2026 — 19 kolejnych makiet do najcenniejszych otwartych zleceń** (przełącznik zestawów danych Alfa/Beta/Gamma, symulator działania, moduły z ceną i Kalkulator Etapu 1):

- [Skład kroniki na 300–400 stron: siatka, zdjęcia i pliki do druku](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-2026/dtp-kronika-400-stron/)
- [Dziennik typu workbook: szablony stron, okładka i cztery wersje do druku](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-2026/workbook-200-stron/)
- [Łazienka 3D do konfiguratora: jedna scena, 15–20 wariantów, ten sam kadr](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-2026/lazienka-3d-konfigurator/)
- [Grafika pakietu edukacyjnego: jeden styl dla ilustracji, ikon, plansz i prezentacji](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-2026/pakiet-edukacyjny-grafika/)
- [E-book od tematu do automatycznej sprzedaży, z mentoringiem krok po kroku](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-2026/ebook-sprzedaz-automatyczna/)
- [Middleware dla enova365: dane tylko do odczytu przez własne REST API](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-2026/middleware-enova365-api/)
- [Asystent przy projektach: tablica zadań, codzienne priorytety i podsumowanie](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-2026/asystent-zadania-projekty/)
- [Talia 52 kart rozwojowych: koncepcja, karty, rewers, pudełko i książeczka](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-2026/talia-52-kart-projekt/)
- [Rebranding dwóch marek: firma technologiczna i jej produkt SaaS](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-2026/rebranding-firma-saas/)
- [Montaż około 20 rolek miesięcznie: szablon, stały rytm i archiwum](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-2026/montaz-rolek-fitness/)
- [Trzy projekty premium dla marki dziecięcej: moodboard, seria i pliki](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-2026/grafika-premium-dla-dzieci/)
- [Sklep z dwiema kategoriami, płatnościami online, Allegro i blogiem](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-2026/sklep-dwie-kategorie-allegro/)
- [Przeniesienie serwisu z Laravel na WordPress bez zmiany wyglądu i treści](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-2026/migracja-laravel-wordpress/)
- [Sklep WooCommerce na rynku niemieckim: mapa, kategorie i treści DE](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-2026/woocommerce-seo-de/)
- [Szata graficzna nowej marki suplementów: etykieta wzorcowa i seria](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-2026/suplementy-etykiety-seria/)
- [Social media i wizytówka Google: treści, rolki, opinie i widoczność lokalna](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-2026/social-media-wizytowka-google/)
- [Kalendarze i materiały na jubileusz firmy: koncepcja, kalendarze i roll-upy](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-2026/kalendarze-jubileuszowe/)
- [Animowane instrukcje montażu mebli: próbka, szablon i seria](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-2026/animacje-instrukcji-mebli/)
- [Asystent AI do prawa i podatków oparty na zweryfikowanych źródłach (RAG)](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-25-10-2026/asystent-ai-prawo-rag/)

**25.10.2026 — 5 bezpłatnych kalkulatorów dla firm** (liczysz na swoich danych, założenia widoczne wprost, nic nie jest zapisywane): [wszystkie narzędzia](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/narzedzia-fb-25-10-2026/)

- [Ile zleceń ucieka przy wolnej odpowiedzi](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/narzedzia-fb-25-10-2026/kalkulator-strat-zapytan/)
- [Audyt gotowości procesu na AI z kontrolą operatora](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/narzedzia-fb-25-10-2026/audyt-gotowosci-ai/)
- [Koszt nieodwołanych wizyt i przypomnienia SMS](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/narzedzia-fb-25-10-2026/kalkulator-rezerwacji-noshow/)
- [Budżet i etapy strony, katalogu lub systemu](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/narzedzia-fb-25-10-2026/estimator-wdrozenia-www/)
- [Koszt ręcznego przeklejania danych](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/narzedzia-fb-25-10-2026/kalkulator-automatyzacji-raportow/)

**24.10.2026 — 8 hubów architektury** (typowe zlecenia, warstwy rozwiązania do kliknięcia, moduły, co zostaje u klienta, ryzyka, działające próbki i kalkulator Etapu 1):

- [Wszystkie huby](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/huby-architektury-24-10-2026/)
- [Strony WWW i landing pages](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/huby-architektury-24-10-2026/strony-www-landing/) · [Sklepy e-commerce](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/huby-architektury-24-10-2026/sklepy-ecommerce/) · [Automatyzacje AI i boty](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/huby-architektury-24-10-2026/automatyzacje-ai-boty/) · [Aplikacje webowe, CRM i ERP](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/huby-architektury-24-10-2026/aplikacje-crm-erp/)
- [Skrypty, integracje API i bazy danych](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/huby-architektury-24-10-2026/integracje-api-bazy/) · [Analityka, Excel/CSV i prace biurowe](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/huby-architektury-24-10-2026/analityka-excel-biuro/) · [Copywriting techniczny i tłumaczenia](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/huby-architektury-24-10-2026/copywriting-tlumaczenia/) · [Audyty, poprawki i optymalizacja](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/huby-architektury-24-10-2026/audyty-poprawki/)

**24.10.2026 — dwa symulatory na żywo** (wszystko działa w przeglądarce na fikcyjnych danych, strona niczego nie zapisuje ani nie wysyła):

- [Automatyzacja obiegu zapytań i ofert](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/fb-kamil-24-10-2026/automatyzacja-obiegu-ofert/): wybór branży albo własne zapytanie, wycena z cennika w 15 sekund, szkic odpowiedzi, tablica statusów i kalkulator odzyskanego czasu oraz zleceń.
- [Lokalne AI pod kontrolą operatora](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/fb-kamil-24-10-2026/lokalne-ai-pod-kontrola/): czat w chmurze a lokalne AI, przepływ danych, konsola operatora z walidatorem (kwoty, dane osobowe, tajemnica przedsiębiorstwa) i kalkulator subskrypcji.

Wszystkie makiety z 23.10 i 24.10 mają od 24.10 „Kalkulator Etapu 1 (30% na start przez bezpieczną umowę Useme)” z wyborem modułów i gotowym zakresem do wklejenia w rozmowie na Useme.

**24.10.2026 — 15 kolejnych makiet do otwartych zleceń** (motyw jasny/ciemny, moduły z ceną, plan trzech etapów i gotowa akceptacja Etapu 1 do wklejenia na Useme):

- [Social media platformy VIN: terminarz, rolki twórców i pomiar leadów](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-24-10-2026/social-vin-leady/) · [Instagram marki ślubnej](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-24-10-2026/instagram-slubny/) · [Korekta transkrypcji full verbatim](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-24-10-2026/transkrypcje-verbatim/)
- [Social media marki spożywczej od zera](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-24-10-2026/social-marka-spozywcza/) · [Audyt sklepu na rynek polski i lista twórców](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-24-10-2026/audyt-rynek-pl-tworcy/) · [LinkedIn marki i ekspertów](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-24-10-2026/linkedin-marka-eksperci/)
- [Workflow AI do wideo produktowego](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-24-10-2026/workflow-ai-wideo/) · [Meta Ads dla 20 nieruchomości](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-24-10-2026/nieruchomosci-meta-leady/) · [Program partnerski portalu motoryzacyjnego](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-24-10-2026/program-partnerski-portal/)
- [Facebook firmy przeprowadzkowej](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-24-10-2026/facebook-przeprowadzki/) · [Social media dla klientów agencji](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-24-10-2026/social-agencja-projekty/) · [Materiały sprzedażowe marki domów](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-24-10-2026/materialy-marki-domow/)
- [SEO i widoczność w AI sklepu z biżuterią](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-24-10-2026/seo-ai-bizuteria/) · [Social media biura podróży](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-24-10-2026/social-biuro-podrozy/) · [Wizualizacje architektoniczne](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-24-10-2026/wizualizacje-3d/)

**24.10.2026 — Blueprint Hubs: 83 karty planu i wyceny do otwartych zleceń** (plan w krokach, elementy do odbioru, narzędzia, ryzyka i podział ceny na trzy etapy rozliczane przez Useme), w ośmiu kategoriach. Bez danych zleceniodawców.

- [Wszystkie kategorie](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/audyty-24-10-2026/)
- [Social media i content](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/audyty-24-10-2026/social-media/) · [Reklamy, SEO i analityka](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/audyty-24-10-2026/reklamy-seo/) · [Grafika, 3D i animacja](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/audyty-24-10-2026/grafika-3d/) · [Wideo i montaż](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/audyty-24-10-2026/wideo-montaz/)
- [Strony i aplikacje webowe](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/audyty-24-10-2026/strony-aplikacje/) · [Sklepy, integracje i narzędzia](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/audyty-24-10-2026/sklepy-integracje/) · [Teksty, korekta i tłumaczenia](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/audyty-24-10-2026/teksty-tlumaczenia/) · [Programy partnerskie i wsparcie](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/audyty-24-10-2026/wsparcie-operacyjne/)

Makiety z 23.10 mają od 24.10 sekcję „Zatwierdź zakres Etapu 1” z gotową wiadomością do wklejenia na Useme.

**23.10.2026 — 16 makiet funkcji do otwartych zleceń** (jeden plik HTML każda, motyw jasny/ciemny, rozpisanie zakresu na moduły i plan rozliczenia w trzech etapach). Fikcyjne dane, nic nie jest zapisywane.

- [System zarządzania stajnią](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-23-10-2026/stadnina-system/)
- [Strona sprzedażowa z katalogiem i pozyskiwaniem leadów](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-23-10-2026/strona-leady-salon/)
- [Autoposter AI i poprawki sklepu](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-23-10-2026/autoposter-ai-sklep/)
- [Generator ofert PDF dla grupy spółek](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-23-10-2026/generator-ofert-pdf/)
- [Strona salonu beauty z rezerwacją online](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-23-10-2026/salon-beauty-rezerwacje/)
- [Modularna strona WordPress bez uzależnienia od wykonawcy](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-23-10-2026/wordpress-modularny/)
- [Wprowadzanie 1500 produktów z kontrolą jakości](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-23-10-2026/katalog-1500-produktow/)
- [Ścieżka zakupowa WooCommerce: diagnoza i poprawki](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-23-10-2026/woocommerce-konwersja/)
- [Wystawianie 500 aukcji części samochodowych na Allegro](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-23-10-2026/allegro-czesci-500/)
- [Wypożyczalnia sprzętu z rezerwacją i płatnością online](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-23-10-2026/wypozyczalnia-sprzetu/)
- [Strona szkoły językowej online w stylu editorial](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-23-10-2026/szkola-jezykowa-online/)
- [Uruchomienie sklepu Shoper ze sprzętem sportowym](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-23-10-2026/shoper-uruchomienie-sklepu/)
- [Nowy szablon graficzny sklepu Shoper](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-23-10-2026/shoper-nowy-szablon/)
- [Automatyzacje procesów z człowiekiem w pętli](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-23-10-2026/automatyzacje-agencja/)
- [Analiza UX sklepu z rekomendacjami do wdrożenia](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-23-10-2026/audyt-ux-sklepu/)
- [Architektura autorskiego systemu AI z kontrolą człowieka](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/makiety-23-10-2026/projekt-ai-architektura/)

**23.10.2026 — prototyp architektury: lokalny system agentów AI z kontrolą człowieka** (dane lokalnie na mini PC/NAS, agent publiczny odcięty od bazy prywatnej, n8n + Python, kolejka akceptacji). Fikcyjne dane, cała logika w przeglądarce.

- [Prototyp — podgląd](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/probki-23-10-2026/agent-lokalny/)
- [Pliki źródłowe prototypu](probki-23-10-2026/agent-lokalny/)

Poprzednio: **16.10.2026 — próbka jubilerska**, commit `247d15c` ([podgląd](https://soliddigitalpolska-create.github.io/solid-digital-probki250-13/probki-16-10-2026/jewellery/)).

## Pełna mapa katalogów

Nazwy z liczbami są historycznymi nazwami zestawów. Nie oznaczają liczby repozytoriów ani aktualnej liczby próbek. Poniższe linki prowadzą do plików w GitHubie; starsza strona główna Pages pokazuje tylko część materiałów.

| Katalog | Zawartość |
| --- | --- |
| [audyty-24-10-2026/](audyty-24-10-2026/) | 30 kart planu i wyceny do zleceń w sześciu kategoriach |
| [makiety-23-10-2026/](makiety-23-10-2026/) | 16 makiet funkcji do zleceń: systemy, strony, sklepy, automatyzacje, analiza UX i architektura AI |
| [probki-23-10-2026/](probki-23-10-2026/) | Prototyp lokalnego systemu agentów AI z akceptacją człowieka |
| [probki-16-10-2026/](probki-16-10-2026/) | Próbka jubilerska |
| [probki-dodatkowe-v2-15/](probki-dodatkowe-v2-15/) | Audyt i konfiguracja reklam, e-mail flow, Shopify, WordPress, teksty i lokalizacja |
| [probki-nastepny-krok-15/](probki-nastepny-krok-15/) | Przykładowy kolejny etap GoGdansk |
| [probki-plus28-15/](probki-plus28-15/) | Automatyzacje, Allegro, wnętrza, wideo, animacja, LinkedIn, DTP, WordPress i pozostałe materiały |
| [probki-wszystkie-kategorie-15/](probki-wszystkie-kategorie-15/) | Interfejsy, e-book, zagadki, tłumaczenia, newsletter, webhook płatności i procedury |
| [probki325-15/](probki325-15/) | Karty, copy nieruchomości, QA, dachy i WordPress |
| [probki295-14/](probki295-14/) | Projekty dziecięce, OZE, oklejenie pojazdów, moda, Nuxt i UI |
| [probki250-13/](probki250-13/) | Pierwotne cztery przykłady: branding, grafiki, player i front szkoły |

## Jak utrzymujemy repozytorium

Gałąź publikacji to `main`. 3 grudnia 2026 r. jej drzewo zawierało **929 plików HTML**. Migawka z 3 listopada zawierała 841 plików HTML, a odrębny katalog aplikacji odwoływał się wówczas do 764 różnych próbek. Strona główna Pages pokazuje wybór materiałów. Pełniejsze zestawy są dostępne przez powyższy indeks i katalogi. Nazwy i adresy istniejących plików zachowujemy, a backend i rejestry operacyjne prowadzimy w osobnym repozytorium.

- Bieżąca gałąź publikacji: **`main`**.
- Kolejne próbki dodajemy do opisanego katalogu i uzupełniamy ten indeks.
- Zachowujemy istniejące ścieżki, żeby linki przekazane odbiorcom nadal działały.
- To publiczne portfolio. Nie dodajemy `.env`, kluczy, cookies, danych klientów, prywatnej korespondencji ani zrzutów bazy.
- Backend i konfiguracja prywatnych usług nie są częścią tego portfolio.

Indeks uporządkowano **17.10.2026**. W tej zmianie nie modyfikowano plików istniejących demonstracji ani ich adresów.
