# Smok Leo — wersja pionowa

Oddzielny prototyp oparty na sprawdzonych mechanikach gry bazowej. Oryginalny `games/platformer/prototype/` pozostaje bez zmian.

## Zawartość
- 11 pięter Wielkiego Lasu prowadzi stopniowo w górę (od polany do górnych koron drzew).
- Podwójny skok: dwa skoki przed kolejnym lądowaniem.
- Kontrolowane opadanie: przytrzymanie przycisku skoku podczas spadania zmniejsza prędkość opadania.
- Osobny zapis `smokLeoVerticalProgressV1`, niezależny od postępu wersji stabilnej.
- Zachowane dialogi Sowy Oli i Kropki, nauka 32 liter, zbieranie słów, tęczowy most i punkty kontrolne.
- Litery są rozłożone po 11 piętrach, z lekkim przesunięciem wysokości na każdym poziomie. Trzy leśne stacje zamiast pustych przełączników: w każdej trzeba połączyć trzy polskie litery z właściwymi obrazkami. Po ukończeniu otwiera się tajna ścieżka.
- Zagadki działają na dotyku i myszce; błędna para nie blokuje postępu, można próbować ponownie.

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
