# Smok Leo — wersja pionowa

Oddzielny prototyp oparty na sprawdzonych mechanikach gry bazowej. Oryginalny `games/platformer/prototype/` pozostaje bez zmian.

## Zawartość
- 8 pięter Wielkiego Lasu prowadzi stopniowo w górę (od polany do górnych koron drzew).
- Podwójny skok: dwa skoki przed kolejnym lądowaniem.
- Kontrolowane opadanie: przytrzymanie przycisku skoku podczas spadania zmniejsza prędkość opadania.
- Osobny zapis `smokLeoVerticalProgressV1`, niezależny od postępu wersji stabilnej.
- Zachowane dialogi Sowy Oli i Kropki, nauka 32 liter, zbieranie słów, przełączniki, tajne platformy, tęczowy most i punkty kontrolne.

## Kontrola jakości
- GitHub Actions uruchamia testy Chromium na komputerze i w widoku mobilnym.
- Test sprawdza spotkanie z Olą, 32 litery, ciągłość platform, podwójny skok i wolniejsze opadanie.

## Sterowanie
- Ruch: ← → / A-D lub ekranowy joystick.
- Skok: spacja / ↑ / W lub ekranowy przycisk.
- Drugi skok: naciśnij skok ponownie w powietrzu.
- Wolniejsze opadanie: przytrzymaj skok podczas spadania.
- Tęczowy most: Q / X lub przycisk tęczy.

Wersja stabilna: `../prototype/index.html`.
