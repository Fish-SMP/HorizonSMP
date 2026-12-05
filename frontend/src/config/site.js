// ГЛАВНЫЙ КОНФИГ САЙТА HORIZON SMP
// Здесь хранятся ВСЕ факты о сервере. Меняйте данные только тут —
// компоненты читают их отсюда. Не добавляйте выдуманных фактов:
// неизвестное помечайте как "[Плейсхолдер]".

export const SERVER = {
  name: "HORIZON SMP",
  address: "horizon.minehost.gg", // IP/адрес для подключения
  version: "26.3", // версия Minecraft
  // Контакты пока не предоставлены — замените плейсхолдер, когда появятся.
  bugReportContact: "[Контакт для баг-репортов]",
};

// Навигация (шапка + подвал). Чтобы добавить страницу:
// 1) добавьте пункт сюда, 2) создайте файл в src/pages, 3) добавьте <Route> в App.js
export const NAV_LINKS = [
  { path: "/", label: "Главная", testId: "nav-home" },
  { path: "/shop", label: "Магазин", testId: "nav-shop" },
  { path: "/my-orders", label: "Мои заказы", testId: "nav-my-orders" },
  { path: "/map", label: "Карта", testId: "nav-map" },
  { path: "/rules", label: "Правила", testId: "nav-rules" },
];

// Медленная бегущая строка на главной. Только нейтральные/проверенные фразы.
export const MARQUEE_WORDS = [
  "HORIZON SMP",
  "Выживание",
  SERVER.address,
  `Версия ${SERVER.version}`,
  "Честная игра",
  "Строй. Исследуй. Живи.",
];
