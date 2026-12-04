# HORIZON SMP — гид по редактированию (для людей и нейросетей)

Стек: React (CRA + craco, Tailwind, shadcn/ui, framer-motion, lenis) + FastAPI + MongoDB.

## Где что лежит
| Что изменить | Файл |
|---|---|
| Адрес, версия, контакт для баг-репортов, навигация, бегущая строка | `frontend/src/config/site.js` |
| Товары, цены, подкатегории магазина | `frontend/src/config/shopProducts.js` |
| Меню карты и ссылка на веб-карту (iframe) | `frontend/src/config/mapMenu.js` |
| Текст правил и блок баг-репортов | `frontend/src/config/rules.js` |
| Цвета, шрифты, фоны, анимации CSS | `frontend/src/index.css` |
| Страницы | `frontend/src/pages/*Page.jsx` |
| Шапка / подвал / плавный скролл | `frontend/src/components/layout/` |
| Логотип (+ `frontend/public/favicon.svg`) | `frontend/src/components/brand/Logo.jsx` |
| Корзина (состояние, localStorage) | `frontend/src/context/CartContext.jsx` |
| Карточка товара, корзина, оформление | `frontend/src/components/shop/` |
| Backend (демо-заказы) | `backend/server.py` |

## Частые задачи
- **Добавить товар** — новый объект в `PRODUCTS` (см. комментарий в файле). `price: null` показывается как «[Цена]».
- **Подключить карту** — задать `MAP_EMBED_URL` и `href` у пунктов `MAP_MENU`.
- **Новая страница** — файл в `src/pages`, `<Route>` в `src/App.js`, пункт в `NAV_LINKS`.
- **Реальная оплата** — сейчас ДЕМО: `POST /api/orders/demo` лишь сохраняет заказ (коллекция `demo_orders`, статус `demo`). Заменить на платёжного провайдера в `backend/server.py` и `CheckoutDialog.jsx`, затем убрать плашки «демо-режим».

## Правила контента
Не выдумывать факты о сервере (цены, товары, данные карты, контакты, фичи). Неизвестное — в виде `[Плейсхолдер]`.
Все интерактивные элементы имеют `data-testid`.
