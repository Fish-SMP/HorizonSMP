// Карточка товара. Данные — из config/shopProducts.js.
import { motion } from "framer-motion";
import { Box, Coins, Crown, Gem, Package, Plus, Sword } from "lucide-react";
import { toast } from "sonner";
import { RARITY_COLORS, formatAmount, formatPrice } from "@/config/shopProducts";
import { useCart } from "@/context/CartContext";

// Доступные иконки для поля icon в конфиге товаров/категорий.
export const ICONS = { crown: Crown, coins: Coins, box: Box, sword: Sword, gem: Gem, package: Package };

// Таблица шансов кейса — видна игроку до покупки.
export const DropTable = ({ drops, testId }) => (
  <ul className="space-y-1.5 border-t border-white/5 pt-3" data-testid={testId}>
    {drops.map((d) => (
      <li key={d.rarity} className="flex items-center justify-between gap-2 font-mono text-xs">
        <span className="flex items-center gap-2" style={{ color: RARITY_COLORS[d.rarity] }}>
          <span className="h-2 w-2" style={{ background: RARITY_COLORS[d.rarity] }} />{d.label}
        </span>
        <span className="text-zinc-200">{formatAmount(d.amount)} {d.currency}</span>
        <span className="w-9 text-right text-zinc-400">{d.chance}%</span>
      </li>
    ))}
  </ul>
);

export const ProductCard = ({ product, index }) => {
  const { add } = useCart();
  const Icon = ICONS[product.icon] || Package;

  const onAdd = () => {
    add(product.id);
    toast.success("Добавлено в корзину", { description: product.name });
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: Math.min(index, 8) * 0.05, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex flex-col border border-white/8 bg-[#0E1117] transition-colors duration-300 hover:border-gold/40"
      data-testid={`product-card-${product.id}`}
    >
      {/* визуал: картинка в «прожекторе» или иконка на воксельной сетке */}
      <div className="relative aspect-square overflow-hidden bg-[#0B0D12]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_60%,rgba(245,184,65,0.22),transparent_60%)] opacity-70 transition-opacity duration-500 group-hover:opacity-100" />
        {product.image ? (
          <img src={product.image} alt={product.name}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Icon size={56} strokeWidth={1.2} className="text-gold transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-110" />
          </div>
        )}
        <span className="absolute left-3 top-3 font-mono text-[11px] tracking-[0.2em] text-zinc-300">
          #{String(index + 1).padStart(2, "0")}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <h3 className="font-display text-lg font-bold text-white" data-testid={`product-name-${product.id}`}>{product.name}</h3>
        <p className="text-sm text-zinc-400">{product.description}</p>
        {product.drops && <DropTable drops={product.drops} testId={`product-drops-${product.id}`} />}
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="font-mono text-base font-semibold text-gold" data-testid={`product-price-${product.id}`}>
            {formatPrice(product.price)}
          </span>
          <button onClick={onAdd} data-testid={`add-to-cart-${product.id}`}
            className="pixel-btn inline-flex items-center gap-2 bg-gold px-4 py-2 font-display text-xs font-bold uppercase text-black transition-[background-color,transform] duration-300 hover:bg-gold-bright active:scale-95">
            <Plus size={14} /> В корзину
          </button>
        </div>
      </div>
    </motion.article>
  );
};