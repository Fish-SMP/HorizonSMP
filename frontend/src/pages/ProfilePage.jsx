import { useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { Box, Clock3, Package, Palette } from "lucide-react";
import { Link, Navigate } from "react-router-dom";
import { PageHeader } from "@/components/motion/Reveal";
import { useAuth } from "@/context/AuthContext";
import { API, useCatalog } from "@/hooks/useCatalog";
import { formatPrice } from "@/config/shopProducts";
import { STATUS } from "@/pages/OrderPage";
import { CaseOpener } from "@/components/shop/CaseOpener";

const THEMES = [{ id: "dark", label: "Тёмная" }, { id: "light", label: "Светлая" }, { id: "system", label: "Системная" }];

export default function ProfilePage() {
  const { token, user, headers, updateTheme, refreshUser, logout } = useAuth();
  const { products } = useCatalog();
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["profile", token],
    enabled: Boolean(token),
    queryFn: async () => (await axios.get(`${API}/profile`, { headers })).data,
    refetchInterval: 30000,
  });
  const cases = useMemo(() => products.filter((p) => p.category === "cases"), [products]);
  useEffect(() => { if (data) refreshUser().catch(() => {}); }, [data, refreshUser]);
  if (!token) return <Navigate to="/account" replace />;
  const inventory = data?.case_inventory || {};
  const count = Object.values(inventory).reduce((sum, value) => sum + Number(value || 0), 0);

  return (
    <main className="mx-auto max-w-7xl px-5 sm:px-10" data-testid="profile-page">
      <PageHeader eyebrow="Личный кабинет" title={["Профиль"]} subtitle="Ваши покупки, кейсы и настройки HORIZON SMP." />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section className="space-y-6">
          <div className="border border-white/10 bg-[#0E1117] p-6">
            <div className="flex items-center justify-between gap-4"><div><p className="eyebrow">Аккаунт</p><h2 className="mt-2 font-display text-xl font-bold text-white">{user?.nickname || "Игрок"}</h2><p className="mt-1 text-sm text-zinc-400">{user?.email}</p></div><Package className="text-gold" size={28} /></div>
          </div>
          <section className="border border-white/10 bg-[#0E1117] p-6" data-testid="profile-inventory">
            <div className="mb-5 flex items-center justify-between"><div><p className="eyebrow">Инвентарь</p><div className="mt-1 flex items-center gap-3"><h2 className="font-display text-xl font-bold text-white">Ваши кейсы</h2>{Number(data?.new_items || 0) > 0 && <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-red-600 px-1.5 font-mono text-xs font-bold text-white" aria-label="Новые предметы">{data.new_items}</span>}</div></div><span className="font-mono text-sm text-zinc-400">{isLoading ? "…" : count} шт.</span></div>
            {isLoading ? <p className="text-sm text-zinc-400">Загружаем инвентарь…</p> : count === 0 ? <p className="text-sm text-zinc-400">Пока пусто. Купленные кейсы появятся здесь после подтверждения оплаты.</p> :
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                {cases.filter((product) => Number(inventory[product.id] || 0) > 0).map((product) => (
                  <div key={product.id} className="border border-white/10 bg-black/20 p-3">
                    <div className="relative"><img src={product.image} alt="" className="aspect-square w-full object-contain" /><span className="absolute -right-1 -top-1 flex h-7 min-w-7 items-center justify-center rounded-full bg-zinc-700 px-1 font-mono text-xs font-bold text-white">{inventory[product.id]}</span></div>
                    <p className="mt-2 text-center text-xs font-semibold text-white">{product.name}</p>
                    <button onClick={() => document.getElementById(`case-${product.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" })} className="mt-3 w-full border border-gold/40 py-2 text-xs text-gold">Выбрать</button>
                  </div>
                ))}
              </div>}
          </section>
          {count > 0 && <section className="space-y-4"><p className="eyebrow">Открытие</p>{cases.filter((product) => Number(inventory[product.id] || 0) > 0).map((product) => <div id={`case-${product.id}`} key={product.id}><CaseOpener inventory product={product} left={inventory[product.id]} onOpened={refetch} /></div>)}</section>}
          <section className="border border-white/10 bg-[#0E1117] p-6">
            <div className="mb-4 flex items-center gap-2"><Clock3 className="text-gold" size={18} /><h2 className="font-display text-lg font-bold text-white">История заказов</h2></div>
            {!data?.orders?.length ? <p className="text-sm text-zinc-400">Заказов пока нет. <Link to="/shop" className="text-gold">Открыть магазин</Link></p> : data.orders.map((order) => <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-white/5 py-3"><div><p className="font-mono text-sm text-gold">{order.code}</p><p className="text-xs text-zinc-500">{new Date(order.created_at).toLocaleDateString("ru-RU")} · {order.items.length} поз.</p></div><div className="text-right"><p className="font-mono text-sm text-white">{formatPrice(order.total)}</p><p className="text-xs" style={{ color: STATUS[order.status]?.color }}>{STATUS[order.status]?.label || order.status}</p></div></div>)}
          </section>
          {data?.case_history?.length > 0 && <section className="border border-white/10 bg-[#0E1117] p-6"><div className="mb-4 flex items-center gap-2"><Box size={18} className="text-gold" /><h2 className="font-display text-lg font-bold text-white">История открытий</h2></div>{data.case_history.slice().reverse().map((entry, index) => <div key={index} className="flex justify-between gap-3 border-t border-white/5 py-3 text-sm"><span className="text-zinc-400">{entry.case_name || entry.product_id}</span><span className="flex items-center gap-2"><b className="text-white">{entry.label}: {entry.amount} {entry.currency}</b><span className={`text-xs ${entry.status === "issued" ? "text-emerald-400" : "text-gold"}`}>{entry.status === "issued" ? "Выдано" : "Ожидает выдачи"}</span></span></div>)}</section>}
        </section>
        <aside className="h-fit border border-white/10 bg-[#0E1117] p-6">
          <div className="mb-4 flex items-center gap-2"><Palette className="text-gold" size={18} /><h2 className="font-display font-bold text-white">Тема сайта</h2></div>
          <div className="space-y-2">{THEMES.map((theme) => <button key={theme.id} onClick={() => updateTheme(theme.id)} className={`w-full border px-4 py-3 text-left text-sm ${(user?.theme || "dark") === theme.id ? "border-gold text-gold" : "border-white/10 text-zinc-400"}`}>{theme.label}{theme.id === "system" ? " — как в системе" : ""}</button>)}</div>
          <p className="mt-4 text-xs leading-relaxed text-zinc-500">Системная тема автоматически следует настройкам светлого или тёмного режима устройства.</p><button onClick={logout} className="mt-6 w-full border border-white/10 py-3 text-xs uppercase tracking-widest text-zinc-400 hover:border-red-400/40 hover:text-red-300">Выйти из аккаунта</button>
        </aside>
      </div>
    </main>
  );
}
