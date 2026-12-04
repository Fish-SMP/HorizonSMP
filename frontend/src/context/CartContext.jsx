// =============================================================================
// КОРЗИНА — глобальное состояние (React Context)
// Хранится в localStorage этого браузера (у каждого посетителя своя корзина).
// Использование в компоненте: const { items, add, remove, setQty, clear } = useCart();
// =============================================================================
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useCatalog } from "@/hooks/useCatalog";

const STORAGE_KEY = "horizon-cart-v1";
const CartContext = createContext(null);

const loadCart = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return raw && typeof raw === "object" ? raw : {};
  } catch {
    return {};
  }
};

export const CartProvider = ({ children }) => {
  // { [productId]: quantity }
  const [quantities, setQuantities] = useState(loadCart);
  const [open, setOpen] = useState(false); // открыт ли drawer корзины
  const { products } = useCatalog();

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(quantities));
  }, [quantities]);

  const value = useMemo(() => {
    // Собираем позиции; товары, удалённые из конфига, игнорируются.
    const items = Object.entries(quantities)
      .map(([id, qty]) => ({ product: products.find((p) => p.id === id), qty }))
      .filter((i) => i.product && i.qty > 0);
    const count = items.reduce((s, i) => s + i.qty, 0);
    // Если хоть у одного товара нет цены — итог неизвестен (null).
    const total = items.every((i) => typeof i.product.price === "number")
      ? items.reduce((s, i) => s + i.product.price * i.qty, 0)
      : null;

    const setQty = (id, qty) =>
      setQuantities((q) => {
        const next = { ...q };
        if (qty <= 0) delete next[id];
        else next[id] = Math.min(qty, 99);
        return next;
      });

    return {
      items,
      count,
      total,
      open,
      setOpen,
      setQty,
      add: (id) => setQty(id, (quantities[id] || 0) + 1),
      remove: (id) => setQty(id, 0),
      clear: () => setQuantities({}),
    };
  }, [quantities, open, products]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => useContext(CartContext);
