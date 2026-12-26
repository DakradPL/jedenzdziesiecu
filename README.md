# Jeden z dziesięciu

Domowa wersja teleturnieju dla 2–10 osób i prowadzącego. Prowadzący ma pytania i odpowiedzi na komputerze, a tablica z pulpitami, szansami i punktami działa w drugim oknie, na telewizorze.

Cała gra to jeden plik, `index.html`. Działa w przeglądarce, bez instalacji i bez internetu.

## Jak zacząć

1. Podłącz telewizor do komputera jako drugi ekran i wybierz tryb **rozszerzony** (w Windows: `Win` + `P`, „Rozszerz”). W trybie powielania zawodnicy zobaczą odpowiedzi.
2. Pobierz `index.html` i otwórz go w Chrome lub Edge.
3. Kliknij **Otwórz tablicę**, przeciągnij nowe okno na telewizor i kliknij w nim **Pełny ekran**.
4. Wpisz imiona i kliknij **Rozpocznij grę**.

## Sterowanie

| Klawisz | Działanie |
| --- | --- |
| `Enter` | dalej |
| `Spacja` | start czasu po przeczytaniu pytania |
| `T` / `N` | odpowiedź dobra / zła |
| `1`–`9`, `0` | wskazanie zawodnika (`0` to numer 10) |
| `A`, `G`, `L` | zgłoszenia finalistów, od lewej |
| `N` | nikt się nie zgłosił |
| `M` | odtworzenie albo zatrzymanie fragmentu utworu |
| `U` | cofnij |

Zawodnika można też wskazać, klikając jego postać na tablicy. Przed grą kliknięcie postaci zmienia jej wygląd. Gra zapisuje się sama, więc odświeżenie strony niczego nie psuje.

## Zasady

Według [regulaminu teleturnieju](https://s.tvp.pl/repository/attachment/3/1/d/31da3f14f0f06fd051dc56ebe07698ac1657191591771.pdf):

- **Etap pierwszy.** Trzy szanse i po dwa pytania dla każdego. Błąd zabiera szansę, dwa błędy eliminują.
- **Etap drugi.** Kto odpowie dobrze, wyznacza następnego. Po błędzie wyznacza nadal ten sam zawodnik. Pierwsze wskazanie musi paść na przeciwną połowę stanowisk. Gramy do trzech osób.
- **Finał.** Szanse wracają do trzech, a szanse zachowane wcześniej zamieniają się w punkty. Najpierw odpowiada ten, kto pierwszy się zgłosi (10 punktów). Po trzeciej dobrej odpowiedzi zawodnik zaczyna wyznaczać; pytanie na siebie jest warte 20 punktów. Finał ma najwyżej 40 pytań, a każda zachowana szansa daje na koniec 10 punktów.

Czas nie rozstrzyga sam: po sygnale decyduje prowadzący.

## Pytania muzyczne i graficzne

W każdej dwudziestce pytań jest 1 muzyczne (5%), 2 graficzne (10%) i 17 zwykłych. Można je wyłączyć w ustawieniach.

Pliki są w `src/media/`, a treść pytań i pochodzenie w `src/media/spis.json`. Zdjęcia pochodzą z Wikimedia Commons, w domenie publicznej albo na licencjach Creative Commons. Melodie są w domenie publicznej, a gra je syntezator z nut w `narzedzia/muzyka.py`. Autorów i licencje wymienia [ZRODLA.md](ZRODLA.md).

## Własne pytania

W ustawieniach kliknij **Własne pytania** i wklej je lub wczytaj z pliku:

```
# Nasza paczka
Kto spóźnił się na sylwestra? | Bartek
```

Wbudowana baza jest w `src/js/pytania.js`, w tym samym formacie.

## Dla programistów

Źródła są w `src/`, a reguły w `src/js/gra.js`, niezależnie od ekranu. Po zmianach uruchom `node zbuduj.js`, który składa `index.html`. Testy: `node --test`.

Projekt hobbystyczny, niezwiązany z TVP. Krój pisma Barlow na licencji SIL OFL (`src/fonts/OFL.txt`).
