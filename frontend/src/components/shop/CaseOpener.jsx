// Анимация прокрутки кейса. Результат всегда выбирает backend.
import { useState } from "react";
import axios from "axios";
import { motion, useAnimationControls } from "framer-motion";
import { Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { RARITY_COLORS, formatAmount } from "@/config/shopProducts";
import { API } from "@/hooks/useCatalog";
import { useAuth } from "@/context/AuthContext";

const TILE = 132;
const WIN_INDEX = 38;
const TOTAL = 44;

const randomDrop = (drops) => {
  let value = Math.random() * 100;
  for (const drop of drops) { if ((value -= drop.chance) <= 0) return drop; }
  return drops[0];
};

const Tile = ({ drop }) => (
  <div className="flex h-28 w-[120px] shrink-0 flex-col items-center justify-center gap-1 border bg-[#0B0D12]"
    style={{ borderColor: RARITY_COLORS[drop.rarity], boxShadow: `inset 0 -24px 40px -20px ${RARITY_COLORS[drop.rarity]}55` }}>
    <span className="font-display text-base font-black text-white">{formatAmount(drop.amount)}</span>
    <span className="font-mono text-xs text-zinc-300">{drop.currency}</span>
    <span className="font-mono text-[11px]" style={{ color: RARITY_COLORS[drop.rarity] }}>{drop.label}</span>
  </div>
);

export const CaseOpener = ({ orderId, product, left, onOpened, inventory = false }) => {
  const controls = useAnimationControls();
  const { headers } = useAuth();
  const [strip, setStrip] = useState(() => Array.from({ length: TOTAL }, () => randomDrop(product.drops)));
  const [spinning, setSpinning] = useState(false);
  const [reward, setReward] = useState(null);

  const open = async () => {
    setSpinning(true);
    setReward(null);
    try {
      const endpoint = inventory ? `${API}/profile/cases/open` : `${API}/orders/${orderId}/open-case`;
      const { data } = await axios.post(endpoint, { product_id: product.id }, { headers });
      const next = Array.from({ length: TOTAL }, () => randomDrop(product.drops));
      next[WIN_INDEX] = data.reward;
      setStrip(next);
      await controls.set({ x: 0 });
      const jitter = Math.random() * 80 - 40;
      await controls.start({ x: -(WIN_INDEX * TILE) + jitter, transition: { duration: 6, ease: [0.12, 0.8, 0.2, 1] } });
      setReward(data.reward);
      onOpened?.();
    } catch (error) {
      toast.error(error.response?.data?.detail || "Не удалось открыть кейс");
    } finally {
      setSpinning(false);
    }
  };

  return (
    <div className="border border-white/10 bg-[#0E1117] p-5 sm:p-7" data-testid={`case-opener-${product.id}`}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4">
          <img src={product.image} alt="" className="h-14 w-14 object-cover" />
          <div><h3 className="font-display text-lg font-bold text-white">{product.name}</h3>
            <p className="font-mono text-xs text-zinc-400">Осталось открытий: {left}</p></div>
        </div>
        <button onClick={open} disabled={spinning || left < 1} className="pixel-btn flex items-center gap-2 bg-gold px-6 py-3 font-display text-xs font-bold uppercase text-black transition-colors hover:bg-gold-bright disabled:opacity-40">
          {spinning ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />} Открыть кейс
        </button>
      </div>
      <div className="relative h-28 overflow-hidden">
        <div className="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-0.5 -translate-x-1/2 bg-gold shadow-[0_0_16px_#F5B841]" />
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#0E1117] to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#0E1117] to-transparent" />
        <div className="absolute inset-y-0 left-1/2" style={{ marginLeft: -60 }}><motion.div animate={controls} className="flex gap-3">{strip.map((drop, index) => <Tile key={index} drop={drop} />)}</motion.div></div>
      </div>
      {reward && <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-5 text-center text-sm text-zinc-200">Выпало: <b style={{ color: RARITY_COLORS[reward.rarity] }}>{reward.label} — {formatAmount(reward.amount)} {reward.currency}</b>. Награду выдадут в игре вручную.</motion.p>}
    </div>
  );
};
