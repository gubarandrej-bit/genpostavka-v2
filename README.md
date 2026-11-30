# ТД «Генпоставка» — вариант 2 (Industrial Swiss / Blueprint)

Альтернативный редизайн genpostavka.ru, спроектированный с помощью скилла
[ui-ux-pro-max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill).

## Запуск
```
cd site-v2
python3 -m http.server 8080
# открыть http://localhost:8080
```
Статический SPA без сборки: index.html + styles.css + app.js + data.js (477 позиций, 8 разделов, 11 объектов).

## Дизайн-система (design-system/genpostavka-v2/)
- Стиль: Swiss Minimalism + акценты Brutalism — радиус 0, жёсткие смещённые тени, сетка-«чертёж».
- Палитра: Slate (#0F172A / #334155 / #F8FAFC) + один акцент оранжевый #EA580C (текст #C2410C — AA-контраст).
- Шрифты: IBM Plex Sans (текст, заголовки) + JetBrains Mono (артикулы, цены, подписи) — оба с кириллицей.
- Паттерн лендинга: Hero-Centric + Trust (цифры, бренды, объекты) + CTA «Получить КП».
- Тёмная тема (кнопка-луна, сохраняется в localStorage).

## Функции
- Роуты: `#/`, `#/catalog[/раздел[/подраздел]]?q=&page=`, `#/product/<раздел>/<id>`, `#/about`, `#/objects`, `#/vacations`, `#/contacts`, 404.
- Каталог: плитка / таблица, поиск по разделу, фильтр «С ценой», сортировка, пагинация.
- Заявка (корзина) в боковой панели, форма КП с валидацией, лайтбокс объектов, выбор города (3 офиса), поиск Ctrl+K или «/».
- Доступность: видимые label, focus-ring, aria-атрибуты, цели ≥44px, prefers-reduced-motion, scroll-padding под липкую шапку.
