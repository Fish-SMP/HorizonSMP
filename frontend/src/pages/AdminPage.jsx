// =============================================================================
// АДМИН-ПАНЕЛЬ /admin — вход по паролю (ADMIN_PASSWORD в backend/.env),
// список заказов, смена статуса: Оплачен / Выдан / Отменён.
// Токен хранится в sessionStorage (до закрытия вкладки). Ссылки в меню нет.
// =============================================================================
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { Loader2, LogOut } from "lucide-react";
import { toast } from "sonner";
import { formatPrice } from "@/config/shopProducts";
import { API } from "@/hooks/useCatalog";
import { STATUS } from "@/pages/OrderPage";

const TOKEN_KEY = "horizon-admin-token";
const errText = (e) => (typeof e.response?.data?.detail === "string" ? e.response.data.detail : "Ошибка запроса");

const Login = ({ onToken }) => {
  const [pw, setPw] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await axios.post(`${API}/admin/login`, { password: pw });
      sessionStorage.setItem(TOKEN_KEY, data.token);
      onToken(data.token);
    } catch (err) { toast.error(errText(err)); } finally { setLoading(false); }
  };
  return (
    <form onSubmit={submit} className="mx-auto mt-44 max-w-sm space-y-4 border border-white/10 bg-[#0E1117] p-8" data-testid="admin-login-form">
      <h1 className="font-display text-2xl font-black text-white">Админ-панель</h1>
      <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Пароль" data-testid="admin-password-input"
        className="w-full border border-white/10 bg-black/40 px-4 py-3 font-mono text-sm text-white outline-none focus:border-gold/60" />
      <button disabled={loading} data-testid="admin-login-button" className="pixel-btn flex w-full items-center justify-center gap-2 bg-gold py-3 font-display text-xs font-bold uppercase text-black">
        {loading && <Loader2 size={14} className="animate-spin" />} Войти
      </button>
    </form>
  );
};

const OrderRow = ({ o, onStatus }) => (
  <div className="border border-white/10 bg-[#0E1117] p-5" data-testid={`admin-order-${o.code}`}>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="font-mono text-sm"><span className="text-gold">{o.code}</span> · <span className="text-white">{o.nickname}</span>
        <span className="text-zinc-400"> · {new Date(o.created_at).toLocaleString("ru-RU")}</span></div>
      <span className="font-mono text-xs" style={{ color: STATUS[o.status]?.color }}>● {STATUS[o.status]?.label}</span>
    </div>
    <ul className="mt-3 space-y-1 text-sm text-zinc-300">
      {o.items.map((i) => <li key={i.product_id}>{i.quantity} × {i.name} · {i.description} — {formatPrice(i.price * i.quantity)}</li>)}
    </ul>
    {o.case_openings?.length > 0 && (
      <p className="mt-2 text-sm text-zinc-300">Выпало из кейсов: {o.case_openings.map((c) => `${c.amount} ${c.currency}`).join(", ")}</p>
    )}
    <div className="mt-4 flex flex-wrap items-center gap-2">
      <span className="mr-auto font-mono text-gold">{formatPrice(o.total)}</span>
      {["paid", "delivered", "cancelled"].map((s) => (
        <button key={s} onClick={() => onStatus(o.id, s)} disabled={o.status === s} data-testid={`admin-set-${s}-${o.code}`}
          className="border border-white/15 px-3 py-1.5 font-mono text-xs text-zinc-200 transition-colors hover:border-gold hover:text-gold disabled:opacity-30">
          {STATUS[s].label}
        </button>
      ))}
    </div>
  </div>
);

export default function AdminPage() {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY));
  const [filter, setFilter] = useState("");
  const auth = { headers: { Authorization: `Bearer ${token}` } };
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["admin-orders", filter, token],
    enabled: Boolean(token),
    queryFn: async () => {
      try { return (await axios.get(`${API}/admin/orders`, { ...auth, params: filter ? { status: filter } : {} })).data; }
      catch (e) { if (e.response?.status === 401) { sessionStorage.removeItem(TOKEN_KEY); setToken(null); } throw e; }
    },
  });
  const { data: rewardData, isLoading: rewardsLoading, refetch: refetchRewards } = useQuery({
    queryKey: ["admin-case-openings", token],
    enabled: Boolean(token),
    queryFn: async () => {
      try { return (await axios.get(`${API}/admin/case-openings`, auth)).data; }
      catch (e) { if (e.response?.status === 401) { sessionStorage.removeItem(TOKEN_KEY); setToken(null); } throw e; }
    },
  });
  if (!token) return <main className="px-5"><Login onToken={setToken} /></main>;

  const setStatus = async (id, status) => {
    try { await axios.post(`${API}/admin/orders/${id}/status`, { status }, auth); toast.success("Статус обновлён"); refetch(); }
    catch (e) { toast.error(errText(e)); }
  };
  const orders = Array.isArray(data?.orders) ? data.orders : [];
  const openings = Array.isArray(rewardData?.openings) ? rewardData.openings : [];
  const markRewardIssued = async (id) => {
    try { await axios.post(`${API}/admin/case-openings/${id}/issued`, {}, auth); toast.success("Награда отмечена как выданная"); refetchRewards(); }
    catch (e) { toast.error(errText(e)); }
  };

  return (
    <main className="mx-auto max-w-5xl px-5 pt-32 sm:px-10" data-testid="admin-page">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-black text-white">Заказы</h1>
        <button onClick={() => { sessionStorage.removeItem(TOKEN_KEY); setToken(null); }} data-testid="admin-logout-button"
          className="flex items-center gap-2 font-mono text-xs text-zinc-400 hover:text-gold"><LogOut size={14} /> Выйти</button>
      </div>
      <div className="mb-6 flex flex-wrap gap-2">
        {[["", "Все"], ...Object.entries(STATUS).map(([k, v]) => [k, v.label])].map(([k, l]) => (
          <button key={k || "all"} onClick={() => setFilter(k)} data-testid={`admin-filter-${k || "all"}`}
            className={`border px-3 py-1.5 font-mono text-xs ${filter === k ? "border-gold text-gold" : "border-white/10 text-zinc-300"}`}>{l}</button>
        ))}
      </div>
      {isLoading ? <Loader2 className="animate-spin text-gold" /> : (
        <div className="space-y-3">
          {orders.length === 0 && <p className="text-sm text-zinc-400" data-testid="admin-no-orders">Заказов нет.</p>}
          {orders.map((o) => <OrderRow key={o.id} o={o} onStatus={setStatus} />)}
        </div>
      )}
      <section className="mt-12" data-testid="admin-case-rewards">
        <h2 className="mb-4 font-display text-2xl font-black text-white">Выдача наград кейсов</h2>
        <p className="mb-4 text-sm text-zinc-400">После открытия кейса награда появляется здесь. Выдайте её игроку в игре и отметьте как выполненную.</p>
        {rewardsLoading ? <Loader2 className="animate-spin text-gold" /> : openings.length === 0 ? <p className="text-sm text-zinc-400">Открытий пока нет.</p> :
          <div className="space-y-3">{openings.map((opening) => (
            <div key={opening.id} className="flex flex-wrap items-center justify-between gap-4 border border-white/10 bg-[#0E1117] p-4" data-testid={`admin-case-reward-${opening.id}`}>
              <div className="min-w-0">
                <p className="font-mono text-sm text-gold">{opening.nickname} <span className="text-zinc-500">· {opening.case_name}</span></p>
                <p className="mt-1 text-sm text-white">{opening.label} — <b>{opening.amount} {opening.currency}</b></p>
                <p className="mt-1 text-xs text-zinc-500">{new Date(opening.opened_at).toLocaleString("ru-RU")} · {opening.rarity}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`font-mono text-xs ${opening.status === "issued" ? "text-emerald-400" : "text-gold"}`}>{opening.status === "issued" ? "Выдано" : "Ожидает выдачи"}</span>
                {opening.status !== "issued" && <button onClick={() => markRewardIssued(opening.id)} className="border border-gold/40 px-3 py-2 font-mono text-xs text-gold hover:bg-gold/10">Отметить выданной</button>}
              </div>
            </div>
          ))}</div>}
      </section>
    </main>
  );
}