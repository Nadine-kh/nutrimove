# 🌿 NutriMove — Персональный гид по питанию и фитнесу

Локальное веб-приложение без зависимостей: чистый HTML5, CSS3 и Vanilla JS.  
Всё хранится в браузере через `localStorage`. Нет сервера, нет фреймворков, нет CDN.

---

## Стек технологий

| Слой       | Решение                              |
|------------|--------------------------------------|
| Разметка   | HTML5 (семантические теги)           |
| Стили      | CSS3 с переменными (`--css-vars`)    |
| Логика     | Vanilla JavaScript (ES2020)          |
| Хранилище  | `localStorage` (профиль, закладки)   |
| Шрифты     | Fraunces + DM Sans (Google Fonts)    |
| Иконки     | SVG + Unicode emoji                  |
| Офлайн     | PWA-манифест (`manifest.json`)       |

---

## Быстрый старт

```bash
# Клонировать / распаковать проект
cd nutrimove

# Вариант 1 — live-server (Node.js)
npm start

# Вариант 2 — Python
python3 -m http.server 3000

# Вариант 3 — открыть напрямую
open index.html   # macOS
start index.html  # Windows
```

Откройте [http://localhost:3000](http://localhost:3000) и пройдите 5-шаговый онбординг.

---

## Структура проекта

```
nutrimove/
├── index.html          # Онбординг (5 шагов)
├── guide.html          # Главное приложение-гид
├── fitness.html        # Фитнес-модуль (заглушка)
├── dashboard.html      # Дневник питания (заглушка)
├── manifest.json       # PWA-манифест
├── package.json
├── .gitignore
├── README.md
└── assets/
    ├── css/
    │   ├── base.css        # CSS-переменные, типографика, анимации
    │   ├── components.css  # Кнопки, карточки, формы, теги и т.д.
    │   └── layout.css      # Сайдбар, тулбар, страницы, онбординг
    ├── js/
    │   ├── i18n.js         # Мультиязычность (RU/EN)
    │   ├── profile.js      # Профиль пользователя + расчёты КБЖУ
    │   ├── bookmarks.js    # Закладки разделов
    │   ├── foodDB.js       # База продуктов (500+ позиций) + поиск
    │   ├── calculators.js  # Калькуляторы: КБЖУ, вода, ИМТ, белок
    │   ├── quiz.js         # Тест знаний (23 вопроса)
    │   └── guide.js        # Рендеринг всех 16 разделов гида
    └── icons/
        └── favicon.svg
```

---

## Модули

### `profile.js`
Профиль хранится в `localStorage` под ключом `nm-profile`.  
Формула расчёта калорий — **Mifflin–St Jeor** × коэффициент активности.

| Функция | Описание |
|---------|----------|
| `getProfile()` | Читает профиль, мёрджит с дефолтами |
| `saveProfile(p)` | Сохраняет в localStorage |
| `calcCalories(p)` | BMR × activity ± цель |
| `calcProtein(p)` | Вес × коэфф. по цели |
| `calcWater(p)` | 30 мл/кг + поправка на активность |

### `foodDB.js`
500+ продуктов 14 категорий. Формат записи:
```
[название, категория, ккал, белки, жиры, углеводы, клетчатка, сахар, примечание]
```
Функция `searchFood(query)` — фильтрация по 2+ символам.

### `guide.js`
16 разделов с ленивым рендерингом (`_rendered` dict).  
SVG-радарная диаграмма для витаминов строится через тригонометрию.  
SVG-тарелка здоровья — 4 сектора по принципу Harvard Healthy Eating Plate.

### `quiz.js`
23 вопроса по темам: макронутриенты, витамины, мифы, нормы ВОЗ/AHA.  
Тест выбирает 10 случайных вопросов с перемешиванием.

---

## Разделы гида

| # | Страница | Описание |
|---|----------|----------|
| 1 | Обзор | Профиль, уроки недели, быстрые инструменты |
| 2 | Макронутриенты | Белки, жиры, углеводы + калькулятор КБЖУ |
| 3 | Витамины и минералы | Радар, прогресс-бары, справочник норм |
| 4 | Гидратация | Нормы воды + калькулятор |
| 5 | Тарелка здоровья | SVG Harvard Plate + легенда |
| 6 | Группы продуктов | 6 вкладок с тегами продуктов |
| 7 | Типы питания | Средиземноморский, DASH, Флекси, MIND, WFPB |
| 8 | По цели | Похудение / Набор / Здоровье / Энергия |
| 9 | При заболеваниях | 12 состояний: что есть / избегать |
| 10 | Аллергии | Глютен, лактоза, орехи, яйца и др. |
| 11 | Мифы о питании | 10 мифов с доказательной базой |
| 12 | Калькуляторы | КБЖУ, вода, ИМТ, белок, нормы |
| 13 | Читаем этикетки | Анализ состава по 8 параметрам |
| 14 | Тест знаний | 10 вопросов из 23, с объяснениями |
| 15 | Закладки | Сохранённые разделы |
| 16 | Источники | 10 научных организаций |

---

## Деплой

### GitHub Pages
```bash
git init && git add . && git commit -m "init"
git branch -M main
git remote add origin https://github.com/USER/nutrimove.git
git push -u origin main
# Settings → Pages → Source: main / root
```

### Vercel
```bash
npm i -g vercel
vercel --prod
```

### Netlify
```bash
npm i -g netlify-cli
netlify deploy --prod --dir=.
```

> Так как приложение — статический сайт без серверной части, все три платформы развернут его бесплатно.

---

## Научные источники

1. **ВОЗ** — Healthy diet (2020). who.int
2. **Harvard T.H. Chan School** — The Nutrition Source. hsph.harvard.edu
3. **AHA** — Dietary Recommendations. heart.org
4. **NIH / ODS** — Vitamin & Mineral Fact Sheets. ods.od.nih.gov
5. **EFSA** — Dietary Reference Values. efsa.europa.eu
6. **Cochrane Reviews** — Nutrition meta-analyses. cochranelibrary.com
7. **The Lancet** — EAT-Lancet Commission, 2019. thelancet.com
8. **BMJ** — Nutrition studies. bmj.com
9. **PMID 23636238** — Mediterranean diet RCT (PREDIMED). pubmed.ncbi.nlm.nih.gov
10. **Mifflin MD et al., 1990** — New predictive equations for resting energy expenditure. JADA.

---

## Дорожная карта

- [ ] **v1.1** — Дневник питания (dashboard.html) с трекингом калорий
- [ ] **v1.2** — Фитнес-модуль: план тренировок по цели
- [ ] **v1.3** — Экспорт профиля / рациона в PDF
- [ ] **v1.4** — Service Worker для полного офлайн-режима
- [ ] **v2.0** — Синхронизация через облако (опционально)

---

## Лицензия

MIT © 2024 NutriMove
