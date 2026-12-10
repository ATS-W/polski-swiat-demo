# Polski Świat — Smok Leo

Jedna aktywna gra: pionowa przygoda platformowa z dwoma połączonymi poziomami.

## Gra
- **Poziom 1 — Wielki Las Alfabetu:** 32 litery polskiego alfabetu, Sowa Ola, Kropka, zadania obrazkowe i strażnicy.
- **Poziom 2 — Wieża Słów:** 24 wyspy w czterech krainach, obrazkowe zadania ze słuchu, układanie słów z sylab i próby pamięci po każdej sześciu słów.
- Poziom 2 odblokowuje się po ukończeniu poziomu 1.
- [Poziom 1 — Wielki Las Alfabetu](https://ats-w.github.io/polski-swiat-demo/games/platformer/vertical/)
- [Poziom 2 — Wieża Słów](https://ats-w.github.io/polski-swiat-demo/games/platformer/vertical/level2.html)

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
- Motyle korzystają z lokalnego, autorskiego arkusza SVG z czterema klatkami animacji.
- Nie są pobierane z zewnętrznego serwera.
- Animacja jest dekoracyjna; nie wpływa na kolizje, przeciwników, karty ani fizykę.


### Responsywność gry (10.12.2026)

- Oba poziomy korzystają z identycznego płótna 960×540 (16:9) i wspólnego układu na telefonie.
- Poziom 2 nadal jest pionową wspinaczką: kamera przewija wieżę w górę, ale okno gry ma taki sam format jak w Poziomie 1.
- Sterowanie dotykowe jest identyczne: joystick po lewej, tęczowa umiejętność i skok z zejściem po prawej.
- W Poziomie 2 usunięto tekstowe podpisy przycisków; pełny ekran zachowuje proporcje obrazu.


## Poziom 2 — Wieża Słów (10.12.2026)
- Wieża podzielona na cztery wizualnie różne krainy: Leśna Polana, Jezioro Słów, Chmurne Szczyty i Zamek Opowieści.
- Każda kraina ma własną kolorystykę i typ przeszkody: kolce, gejzer, wir wiatru lub kryształy.
- Po każdych sześciu słowach pojawia się próba pamięci z trzema zadaniami obrazkowymi.
- Wynik prób jest zapisywany lokalnie; po ponownym uruchomieniu można wrócić do niezakończonej próby.
- Wybór słowa i układanie sylab pozostają bez wpisywania tekstu.
- Poziom 1 pozostaje bez zmian.
- Testy Chromium: sukces, w tym test wznowienia próby po odświeżeniu.
