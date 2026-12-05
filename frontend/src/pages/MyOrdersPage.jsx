// ЛИЧНЫЙ СПИСОК ЗАКАЗОВ — хранится в браузере, где оформлялись покупки.
import { useState } from "react";
import { useQueries } from "@tanstack/react-query";
import axios from "axios";
import { ArrowUpRight, ClipboardList, Loader2, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { PageHeader } from "@/components/motion/Reveal";
import { formatPrice } from "@/config/shopProducts";
import { API } from "@/hooks/useCatalog";
import { getMyOrders } from "@/hooks/useCatalog";
import { STATUS } from "@/pages/OrderPage";

const dateLabel = (value) => {
  if (!value) return "Дата не указана";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Дата не указана" : date.toLocaleString("ru-RU");
};

export default function MyOrdersPage() {
  const [orders, setOrders] = useState(getMyOrders);
  const results = useQueries({
    queries: orders.map((saved) => ({
      queryKey: ["my-order", saved.id],
      queryFn: async () => (await axios.get(`${API}/orders/${saved.id}`)).data,
      refetchInterval: 20_000,
      retry: 1,
    })),
  });

  const removeOrder = (id) => {
    const next = orders.filter((order) => order.id !== id);
    localStorage.setItem("horizon-orders-v1", JSON.stringify(next));
    setOrders(next);
  };

  return (
    <main className="mx-auto max-w-5xl px-5 sm:px-10" data-testid="my-orders-page">
      <PageHeader
        testId="my-orders-header"
        eyebrow="Личный раздел"
        title={["Мои заказы"]}
        subtitle="Здесь собраны заказы, оформленные в этом браузере. Статусы обновляются автоматически."
      />

      {orders.length === 0 ? (
        <section className="border border-white/10 bg-[#0E1117] px-6 py-12 text-center" data-testid="my-orders-empty">
          <ClipboardList size={34} className="mx-auto mb-4 text-gold/70" strokeWidth={1.3} />
          <h2 className="font-display text-lg font-bold text-white">Пока заказов нет</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-zinc-400">
            После оформления покупки она появится здесь автоматически.
          </p>
          <Link to="/shop" className="pixel-btn mt-6 inline-flex items-center gap-2 bg-gold px-6 py-3 font-display text-xs font-bold uppercase text-black transition-colors hover:bg-gold-bright">
            Перейти в магазин <ArrowUpRight size={15} />
          </Link>
        </section>
      ) : (
        <div className="space-y-4" data-testid="my-orders-list">
          {orders.map((saved, index) => {
            const query = results[index];
            const order = query?.data;
            const status = STATUS[order?.status] || STATUS.pending;
            return (
              <article key={saved.id} className="border border-white/10 bg-[#0E1117] p-5 sm:p-6" data-testid={`my-order-${saved.code}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-[0.18em] text-zinc-500">Заказ</p>
                    <h2 className="mt-1 font-display text-lg font-bold text-gold">{saved.code}</h2>
                  </div>
                  {query?.isLoading ? (
                    <span className="flex items-center gap-2 font-mono text-xs text-zinc-400"><Loader2 size={14} className="animate-spin" /> Загрузка</span>
                  ) : order ? (
                    <span className="font-mono text-xs" style={{ color: status.color }}>● {status.label}</span>
                  ) : (
                    <span className="font-mono text-xs text-zinc-500">Не удалось загрузить</span>
                  )}
                </div>

                {order && (
                  <div className="mt-4 grid gap-3 border-t border-white/5 pt-4 text-sm sm:grid-cols-2">
                    <div><span className="text-zinc-500">Ник</span><p className="mt-1 font-mono text-white">{order.nickname}</p></div>
                    <div><span className="text-zinc-500">Оформлен</span><p className="mt-1 font-mono text-white">{dateLabel(order.created_at)}</p></div>
                    <div className="sm:col-span-2">
                      <span className="text-zinc-500">Состав</span>
                      <ul className="mt-1 space-y-1 text-zinc-300">
                        {order.items.map((item) => <li key={item.product_id}>{item.quantity} × {item.name}</li>)}
                      </ul>
                    </div>
                    <div className="font-mono text-gold">Итого: {formatPrice(order.total)}</div>
                  </div>
                )}

                <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-white/5 pt-4">
                  <Link to={`/order/${saved.id}`} className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-gold transition-colors hover:text-gold-bright" data-testid={`my-order-open-${saved.code}`}>
                    Открыть заказ <ArrowUpRight size={14} />
                  </Link>
                  <button onClick={() => removeOrder(saved.id)} className="ml-auto inline-flex items-center gap-2 font-mono text-xs text-zinc-500 transition-colors hover:text-red-300" data-testid={`my-order-remove-${saved.code}`}>
                    <Trash2 size={13} /> Убрать из списка
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <p className="mt-6 text-xs leading-relaxed text-zinc-500">
        Список хранится только в этом браузере. Если очистить данные сайта или открыть сайт на другом устройстве, список не перенесётся.
      </p>
    </main>
  );
}
