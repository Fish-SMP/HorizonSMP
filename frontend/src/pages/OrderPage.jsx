// =============================================================================
// СТРАНИЦА ЗАКАЗА /order/:id — статус, состав, реквизиты, открытие кейсов.
// Ссылка уникальна (id заказа). Статус обновляется каждые 20 секунд.
// =============================================================================
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { Copy, Loader2, QrCode } from "lucide-react";
import { toast } from "sonner";
import { PAYMENT } from "@/config/payment";
import { formatPrice } from "@/config/shopProducts";
import { API, useCatalog } from "@/hooks/useCatalog";
import { PageHeader } from "@/components/motion/Reveal";
import { CaseOpener } from "@/components/shop/CaseOpener";

export const STATUS = {
  pending: { label: "Ожидает оплаты", color: "#F5B841" },
  paid: { label: "Оплачен", color: "#4ADE80" },
  delivered: { label: "Выдан в игре", color: "#38BDF8" },
  cancelled: { label: "Отменён", color: "#F87171" },
};

const copy = (t) => { navigator.clipboard?.writeText(t); toast.success("Скопировано", { description: t }); };

const Row = ({ k, v, testId }) => (
  <div className="flex flex-wrap justify-between gap-2 border-b border-white/5 py-3 text-sm">
    <span className="text-zinc-400">{k}</span><span className="font-mono text-white" data-testid={testId}>{v}</span>
  </div>
);

const PaymentBox = ({ order }) => (
  <div className="border border-gold/30 bg-gold/[0.05] p-6" data-testid="order-payment-box">
    <h2 className="font-display text-lg font-extrabold text-white">Как оплатить</h2>
    <p className="mt-2 text-sm text-zinc-300">{PAYMENT.method}</p>
    <Row k="Получатель" v={PAYMENT.recipient} />
    <Row k="Банк" v={PAYMENT.bank} />
    <Row k="Реквизиты" v={PAYMENT.account} testId="order-payment-account" />
    <Row k="Сумма" v={formatPrice(order.total)} />
    <button onClick={() => copy(order.code)} data-testid="order-copy-code"
      className="mt-4 flex w-full items-center justify-between border border-gold/50 bg-black/40 px-4 py-3 text-left">
      <span><span className="block font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">Комментарий к переводу</span>
        <span className="font-mono text-lg text-gold">{order.code}</span></span>
      <Copy size={16} className="text-gold" />
    </button>
    <div className="mt-4 flex aspect-square w-40 items-center justify-center border border-white/10 bg-black/40" data-testid="order-qr">
      {PAYMENT.qrImage ? <img src={PAYMENT.qrImage} alt="QR-код для оплаты" className="h-full w-full object-contain" />
        : <span className="flex flex-col items-center gap-2 text-center font-mono text-[11px] text-zinc-400"><QrCode size={28} />[QR-код]</span>}
    </div>
    <p className="mt-4 text-xs leading-relaxed text-zinc-300">{PAYMENT.note}</p>
  </div>
);

export default function OrderPage() {
  const { id } = useParams();
  const { products } = useCatalog();
  const { data: order, isLoading, isError, refetch } = useQuery({
    queryKey: ["order", id],
    queryFn: async () => (await axios.get(`${API}/orders/${id}`)).data,
    refetchInterval: 20_000,
  });

  if (isLoading) return <main className="flex min-h-screen items-center justify-center"><Loader2 className="animate-spin text-gold" /></main>;
  if (isError || !order) return <main className="mx-auto max-w-7xl px-5 pt-40 text-zinc-300 sm:px-10" data-testid="order-not-found">Заказ не найден.</main>;

  const st = STATUS[order.status] || STATUS.pending;
  const casesLeft = order.cases_left || {};
  const openings = Array.isArray(order.case_openings) ? order.case_openings : [];

  return (
    <main className="mx-auto max-w-7xl px-5 sm:px-10" data-testid="order-page">
      <PageHeader testId="order-header" eyebrow={`Заказ ${order.code}`} title={["Ваш заказ"]}
        subtitle="Сохраните эту страницу в закладки — здесь виден статус заказа и открываются кейсы." />
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="border border-white/10 bg-[#0E1117] p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-extrabold text-white">Состав</h2>
            <span className="font-mono text-xs uppercase tracking-[0.15em]" style={{ color: st.color }} data-testid="order-status">● {st.label}</span>
          </div>
          <Row k="Ник" v={order.nickname} />
          {order.items.map((i) => <Row key={i.product_id} k={`${i.name} · ${i.description}`.slice(0, 60)} v={`${i.quantity} × ${formatPrice(i.price)}`} />)}
          <div className="flex justify-between pt-4 font-mono"><span className="text-zinc-400">Итого</span><span className="text-xl text-gold" data-testid="order-total">{formatPrice(order.total)}</span></div>
        </section>
        <div className="lg:col-span-5">{order.status === "pending" ? <PaymentBox order={order} /> :
          <div className="border border-white/10 bg-[#0E1117] p-6 text-sm text-zinc-300">Оплата подтверждена. {order.status === "delivered" ? "Товары выданы в игре." : "Товары скоро будут выданы в игре."}</div>}
        </div>
      </div>

      {(Object.keys(casesLeft).length > 0 || openings.length > 0) && (
        <section className="mt-12 space-y-5" data-testid="order-cases">
          <h2 className="font-display text-2xl font-black text-white">Открытие кейсов</h2>
          {Object.entries(casesLeft).map(([pid, left]) => {
            const product = products.find((p) => p.id === pid);
            return product ? <CaseOpener key={pid} orderId={order.id} product={product} left={left} onOpened={refetch} /> : null;
          })}
          {openings.length > 0 && (
            <div className="border border-white/10 p-5" data-testid="order-openings">
              <p className="eyebrow mb-3">Ваши награды</p>
              {openings.map((o, i) => <Row key={i} k={products.find((p) => p.id === o.product_id)?.name || o.product_id} v={`${o.label}: ${o.amount} ${o.currency}`} />)}
            </div>
          )}
        </section>
      )}
    </main>
  );
}