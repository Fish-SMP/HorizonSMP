// =============================================================================
// МАГАЗИН: вкладки подкатегорий + сетка карточек.
// Товары и категории — config/shopProducts.js. Корзина — CartDrawer (в App.js).
// =============================================================================
import { useState } from "react";
import { motion } from "framer-motion";
import { Info, Loader2, ShoppingBag, Wallet } from "lucide-react";
import { SHOP_CATEGORIES } from "@/config/shopProducts";
import { useCatalog } from "@/hooks/useCatalog";
import { PageHeader } from "@/components/motion/Reveal";
import { ICONS, ProductCard } from "@/components/shop/ProductCard";
import { useCart } from "@/context/CartContext";

const CategoryTabs = ({ active, onChange }) => (
  <div className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0" data-testid="shop-category-tabs">
    <div className="flex w-max gap-2 border-b border-white/10">
      {SHOP_CATEGORIES.map((c) => {
        const Icon = ICONS[c.icon];
        const isActive = active === c.id;
        return (
          <button key={c.id} onClick={() => onChange(c.id)} data-testid={`category-tab-${c.id}`}
            className={`relative flex items-center gap-2 px-4 py-4 font-mono text-xs uppercase tracking-[0.15em] transition-colors duration-300 ${isActive ? "text-gold" : "text-zinc-400 hover:text-white"}`}>
            <Icon size={15} /> {c.label}
            {isActive && <motion.span layoutId="shop-tab" className="absolute inset-x-0 -bottom-px h-0.5 bg-gold" />}
          </button>
        );
      })}
    </div>
  </div>
);

export default function ShopPage() {
  const [active, setActive] = useState(SHOP_CATEGORIES[0].id);
  const { count, setOpen } = useCart();
  const { products: all, isLoading, isError } = useCatalog();
  const products = all.filter((p) => p.category === active);
  const cat = SHOP_CATEGORIES.find((c) => c.id === active);
  const label = cat?.label;

  return (
    <main className="mx-auto max-w-7xl px-5 sm:px-10" data-testid="shop-page">
      <PageHeader testId="shop-header" eyebrow="Магазин сервера" title={["Магазин"]}
        subtitle="Выберите товары в любых подкатегориях — всё оформляется одним заказом." />

      <div className="mb-10 flex gap-3 border border-gold/25 bg-gold/5 p-4 text-sm text-zinc-200" data-testid="shop-payment-notice">
        <Wallet size={18} className="mt-0.5 shrink-0 text-gold" />
        <span>Оплата <b className="text-gold">переводом по реквизитам</b>: после оформления вы получите код заказа и реквизиты. Товар выдаётся в игре после проверки оплаты.</span>
      </div>

      <CategoryTabs active={active} onChange={setActive} />

      <div className="mt-10 flex items-end justify-between">
        <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white" data-testid="shop-active-category">{label}</h2>
        <span className="font-mono text-xs text-zinc-400">{products.length} шт.</span>
      </div>
      {cat?.note && (
        <p className="mt-4 flex max-w-3xl gap-2 text-sm leading-relaxed text-zinc-300" data-testid="shop-category-note">
          <Info size={16} className="mt-0.5 shrink-0 text-gold" />{cat.note}
        </p>
      )}

      {isLoading && <div className="mt-10 flex justify-center"><Loader2 className="animate-spin text-gold" /></div>}
      {isError && <p className="mt-10 text-sm text-red-300" data-testid="shop-load-error">Не удалось загрузить товары. Обновите страницу позже.</p>}

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" data-testid="product-grid">
        {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
      </div>

      {/* плавающая кнопка корзины на мобильных */}
      {count > 0 && (
        <button onClick={() => setOpen(true)} data-testid="shop-floating-cart-button"
          className="pixel-btn fixed bottom-5 right-5 z-40 flex items-center gap-2 bg-gold px-5 py-3 font-display text-xs font-bold uppercase text-black shadow-[0_10px_40px_rgba(245,184,65,0.35)] md:hidden">
          <ShoppingBag size={16} /> Корзина · {count}
        </button>
      )}
    </main>
  );
}