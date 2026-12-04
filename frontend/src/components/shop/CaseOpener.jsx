// =============================================================================
// ОТКРЫТИЕ КЕЙСА: рулетка. Награду выбирает backend (POST /orders/:id/open-case),
// анимация лишь «докатывает» ленту до выпавшей награды.
// =============================================================================
import { useState } from "react";
import axios from "axios";
import { motion, useAnimationControls } from "framer-motion";
import { Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { RARITY_COLORS, formatAmount } from "@/config/shopProducts";
import { API } from "@/hooks/useCatalog";

const TILE = 132; // ширина плитки + отступ, px
const WIN_INDEX = 38; // на какой плитке останавливается лента
const TOTAL = 44;

const randomDrop = (drops) => {
  let r = Math.random() * 100;
  for (const d of drops) { if ((r -= d.chance) <= 0) return d; }
  return drops[0];
};

const Tile = ({ d }) => (
  <div className="flex h-28 w-[120px] shrink-0 flex-col items-center justify-center gap-1 border bg-[#0B0D12]"
    style={{ borderColor: RARITY_COLORS[d.rarity], boxShadow: `inset 0 -24px 40px -20px ${RARITY_COLORS[d.rarity]}55` }}>
    <span className="font-display text-base font-black text-white">{formatAmount(d.amount)}</span>
    <span className="font-mono text-xs text-zinc-300">{d.currency}</span>
    <span className="font-mono text-[11px]" style={{ color: RARITY_COLORS[d.rarity] }}>{d.label}</span>
  </div>
);

export const CaseOpener = ({ orderId, product, left, onOpened }) => {
  const controls = useAnimationControls();
  const [strip, setStrip] = useState(() => Array.from({ length: TOTAL }, () => randomDrop(product.drops)));
  const [spinning, setSpinning] = useState(false);
  const [reward, setReward] = useState(null);

  const open = async () => {
    setSpinning(true);
    setReward(null);
    try {
      const { data } = await axios.post(`${API}/orders/${orderId}/open-case`, { product_id: product.id });
      const win = data.reward;
      const next = Array.from({ length: TOTAL }, () => randomDrop(product.drops));
      next[WIN_INDEX] = win;
      setStrip(next);
      await controls.set({ x: 0 });
      const jitter = Math.random() * 80 - 40;
      await controls.start({ x: -(WIN_INDEX * TILE) + jitter, transition: { duration: 6, ease: [0.12, 0.8, 0.2, 1] } });
      setReward(win);
      onOpened?.();
    } catch (e) {
      toast.error(e.response?.data?.detail || "Не удалось открыть кейс");
    } finally {
      setSpinning(false);
    }
  };

  return (
    <div className="border border-white/10 bg-[#0E1117] p-5 sm:p-7" data-testid={`case-opener-${product.id}`}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <img src={product.image} alt="" className="h-14 w-14 object-cover" />
          <div>
            <h3 className="font-display text-lg font-bold text-white">{product.name}</h3>
            <p className="font-mono text-xs text-zinc-400" data-testid={`case-left-${product.id}`}>Осталось открытий: {left}</p>
          </div>
        </div>
        <button onClick={open} disabled={spinning || left < 1} data-testid={`case-open-button-${product.id}`}
          className="pixel-btn flex items-center gap-2 bg-gold px-6 py-3 font-display text-xs font-bold uppercase text-black transition-colors hover:bg-gold-bright disabled:opacity-40">
          {spinning ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />} Открыть кейс
        </button>
      </div>

      {/* лента: центр контейнера = указатель; сдвиг ленты на половину ширины, чтобы плитка встала по центру */}
      <div className="relative h-28 overflow-hidden">
        <div className="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-0.5 -translate-x-1/2 bg-gold shadow-[0_0_16px_#F5B841]" />
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#0E1117] to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#0E1117] to-transparent" />
        <div className="absolute inset-y-0 left-1/2" style={{ marginLeft: -60 }}>
          <motion.div animate={controls} className="flex gap-3">
            {strip.map((d, i) => <Tile key={i} d={d} />)}
          </motion.div>
        </div>
      </div>

      {reward && (
        <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-5 text-center text-sm text-zinc-200" data-testid={`case-reward-${product.id}`}>
          Выпало: <b style={{ color: RARITY_COLORS[reward.rarity] }}>{reward.label} — {formatAmount(reward.amount)} {reward.currency}</b>. Награду выдадут в игре.
        </motion.p>
      )}
    </div>
  );
};
