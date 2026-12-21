# StepTrack 0.5.0 — проектные заметки

## UI reference
Главный экран «Шаги» повторяет общую структуру референса Samsung Health: чёрный фон, верхний заголовок, переключатель даты, большая карточка суточного счётчика с полосой цели, график активности в течение дня, подпись времени обновления и недельная диаграмма.

## Data integrity
- Ручные записи объединяются в сумме собственного дневника, но источник остаётся в истории и CSV.
- Автоматического источника Health Connect пока нет; интерфейс не выдумывает показания датчиков.
- Дистанция и калории — приблизительные коэффициентные оценки, а не измерения.
- Дневная цель изменяема; при медицинских ограничениях не следует использовать её как требование нагрузки.

## Stack
- Vite 7
- Capacitor 8
- JavaScript + CSS
- localStorage, PWA manifest/service worker

## Next
1. Проверить UI на Samsung A55.
2. Добавить native Health Connect read-only integration.
3. Провести проверки суммирования источников и часовых поясов.
4. Подготовить Android APK.


## Version 0.5.0 — demonstration activity profile

- The profile is a deterministic synthetic generator for UI/chart testing only.
- The generated range is Jan 1 of the current year through local today.
- Day totals vary from day to day and between weekdays/weekends.
- Hourly distributions use multiple broad day-shape patterns (morning, evening, biphasic, and all-day) plus irregular short activity bouts.
- Some days include a separate short synthetic activity-session entry of varying duration.
- Sample values are never written into manualSteps/exercises, never exported, and never sent to Health Connect.
- The UI labels the profile as demonstration data in Home, History, Stats, and Settings.

0.5.0: Demo generator now uses varied synthetic day profiles and irregular hourly activity bouts. Demo records remain visibly labeled and isolated from real entries.
