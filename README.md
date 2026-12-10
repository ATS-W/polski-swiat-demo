# Polski Świat — Smok Leo

Jedna aktywna gra: pionowa przygoda platformowa z dwoma połączonymi poziomami.

## Gra
- **Poziom 1 — Wielki Las Alfabetu:** 32 litery polskiego alfabetu, Sowa Ola, Kropka, zadania obrazkowe i strażnicy.
- **Poziom 2 — Wieża Samogłosek:** 24 wyspy (odświeżona mechanika platformowa), wybór obrazków ze słuchu i układanie słów z gotowych sylab.
- Poziom 2 odblokowuje się po ukończeniu poziomu 1.
- Oba poziomy znajdują się w [games/platformer/vertical](games/platformer/vertical/).

## Uruchomienie
Otwórz [grę](https://ats-w.github.io/polski-swiat-demo/) albo [poziom 1](https://ats-w.github.io/polski-swiat-demo/games/platformer/vertical/).
Na Androidzie gra działa w Chrome jako web-app, nie jako natywny APK.

## Wersja pionowa

Oba poziomy otwierają się przez ten sam ekran wyboru trybu. Animacja motyli jest zapisana lokalnie w projekcie.

## Nauka i prywatność
- Zadania początkuющего уровня не требуют письма: ребёнок слушает, выбирает изображения и соединяет готовые элементы.
- Голос зависит от польского синтезатора устройства.
- Прогресс хранится локально в браузере.

## Архив
Старая отдельная версия сохранена в ветке `archive/original-prototype-2026-12-10`. Она не используется активной игрой.


## Aktualizacja kart — 10.12.2026
Ujednolicono wygląd kart liter i sylab w obu poziomach oraz poprawiono przykłady litery Y.


## Tryby zadań w poziomach
- Poziom 1: odpowiedzi to wyłącznie pojedyncze litery polskiego alfabetu.
- Poziom 2: odpowiedzi to wyłącznie pełne słowa; po wskazaniu słowa dziecko układa je z gotowych sylab.


## Zasady kart edukacyjnych
- Poziom 1: wybór wyłącznie pojedynczych liter alfabetu.
- Poziom 2: wybór słów na podstawie ilustracji i układanie ich z gotowych sylab.

Publikacja po poprawie trybów odpowiedzi — 10.12.2026.


## Poziom 2 — aktualizacja rozgrywki — 10.12.2026
- Liczbę kart słownych zwiększono z 16 do 24; dodano: dom, kot, pies, las, sok, nos, kura i mapa.
- Poziom 2 korzysta teraz z tego samego zestawu 12 strażników co Poziom 1: Glutek, smoki, nietoperze i pszczoły.
- Przeniesiono wspólny wygląd, animacje i zachowanie przeciwników; dwa trafienia tęczowym pociskiem kończą się kolorową eksplozją.
- Ujednolicono paletę świata. Sterowanie poziomu 2 zachowuje joystick, skok, zejście i tęczową umiejętność.
- Poziom 1 pozostaje bez zmian.
- Test przeglądarkowy Chromium: sukces.


## Animacja otoczenia — motyle (10.12.2026)
- Dodano animowane motyle w tle obu poziomów, poruszające się niezależnie od sterowania i postaci.
- Źródło: [Butterfly pixel-art sprite sheet](https://pixor.art/library/creatures/butterfly/) autorstwa Pixor / Frakassets.
- Licencja: CC0 — można używać i modyfikować без obowiązku przypisania autorstwa. W grze wykorzystano cztery klatki animacji z pierwszego kierunku sprite sheeta.
- Animacja jest dekoracyjna; nie wpływa na kolizje, przeciwników, karty ani fizykę.


### Responsywność gry (10.12.2026)

- Poziom 1 zachowuje proporcje płótna 16:9 na telefonie, komputerze i w pełnym ekranie.
- Poziom 2 zachowuje proporcje 4:5 na tych samych urządzeniach.
- Oba poziomy dopasowują rozmiar do dostępnej wysokości i szerokości ekranu; pełny ekran nie растягивает изображение и не искажает персонажей.
