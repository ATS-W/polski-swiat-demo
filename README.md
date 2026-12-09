# Polski Świat — Smok Leo (demo)

Publiczna demonstracyjna część dziecięcej gry do nauki języka polskiego.

## Wersje gry

- **Stabilny prototyp:** [games/platformer/prototype](games/platformer/prototype/)
- **Pionowa przygoda:** [games/platformer/vertical](games/platformer/vertical/) — 11 wysp, 32 litery i zadania „Znajdź literę”.
- **Materiały A0:** [content/smok-leo](content/smok-leo/)

## Uruchomienie

Otwórz [wersję demonstracyjną](https://ats-w.github.io/polski-swiat-demo/) albo uruchom plik gry przez lokalny serwer HTTP.

Na Androidzie demonstracja działa w przeglądarce Chrome. To aplikacja webowa, nie natywny plik APK.

## Nauka i prywatność

- Zadania dla początkujących nie wymagają pisania: dziecko wybiera, słucha, rozpoznaje litery i łączy elementy.
- Głos polski zależy od syntezatora dostępnego w urządzeniu.
- Postęp demonstracji jest zapisywany lokalnie w przeglądarce. Nie ma kont ani synchronizacji z serwerem.
- Nie wpisuj danych osobowych.

## Publikacja

GitHub Actions publikuje stronę z gałęzi `main`. Do czasu połączenia pionowej wersji z `main` workflow dołącza jej katalog z gałęzi `feature/smok-leo-vertical-climb`. Po scaleniu workflow automatycznie użyje plików z `main`.
