// Каталог товаров с backend (GET /api/shop/catalog). Цены/шансы — backend/catalog.py
import { useQuery } from "@tanstack/react-query";
import axios from "axios";

export const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const useCatalog = () => {
  const q = useQuery({
    queryKey: ["catalog"],
    queryFn: async () => (await axios.get(`${API}/shop/catalog`)).data,
    staleTime: 5 * 60_000,
  });
  const products = Array.isArray(q.data?.products) ? q.data.products : [];
  return { ...q, products };
};

// Номера заказов этого браузера (для «Мои заказы»)
const KEY = "horizon-orders-v1";
export const getMyOrders = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
};
export const saveMyOrder = (o) =>
  localStorage.setItem(KEY, JSON.stringify([{ id: o.id, code: o.code }, ...getMyOrders()].slice(0, 20)));
