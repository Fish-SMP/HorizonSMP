// КОНФИГ МАГАЗИНА НА FRONTEND — только вкладки, тексты и форматирование.
// ТОВАРЫ, ЦЕНЫ И ШАНСЫ КЕЙСОВ теперь хранятся на backend: backend/catalog.py
// (чтобы цену нельзя было подменить в браузере). Сайт получает их из
// GET /api/shop/catalog — см. src/hooks/useCatalog.js.

export const CURRENCY = "₽";

// Подкатегории магазина (вкладки). id должен совпадать с category в backend/catalog.py.
export const SHOP_CATEGORIES = [
  { id: "categories", label: "Привилегии", icon: "crown",
    note: "Семь ступеней в средневековом стиле — от Землевладельца до Монарха." },
  { id: "currency", label: "Валюты", icon: "coins",
    note: "Money — основная экономика сервера: торговля, государства, налоги и покупки. HT — отдельная премиальная валюта для специальных возможностей." },
  { id: "cases", label: "Кейсы", icon: "box",
    note: "Каждое открытие даёт одну награду — Money или HT. Шансы указаны на карточке до покупки." },
  { id: "items", label: "Предметы и другое", icon: "sword",
    note: "Игровые предметы, услуги и расширение территории государства. Ресурсы, слитки и предметы для обхода развития эпох не продаются." },
];

// Цвета редкостей наград кейсов (ключ = rarity из backend/catalog.py)
export const RARITY_COLORS = {
  common: "#A1A1AA",
  uncommon: "#4ADE80",
  special: "#38BDF8",
  rare: "#818CF8",
  epic: "#E879F9",
  legendary: "#F5B841",
};

export const formatAmount = (n) => Number(n).toLocaleString("ru-RU");

// Форматирование цены: null -> "[Цена]"
export const formatPrice = (price) =>
  typeof price === "number" ? `${price.toLocaleString("ru-RU")} ${CURRENCY}` : "[Цена]";
