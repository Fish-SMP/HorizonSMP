// =============================================================================
// ЕДИНОЕ ОФОРМЛЕНИЕ ЗАКАЗА (оплата переводом по реквизитам)
// POST /api/orders -> заказ со статусом pending -> переход на /order/:id,
// где показаны реквизиты (config/payment.js). Цены считает backend.
// =============================================================================
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Info, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formatPrice } from "@/config/shopProducts";
import { useCart } from "@/context/CartContext";
import { API, saveMyOrder } from "@/hooks/useCatalog";

const NICK_RE = /^[A-Za-z0-9_]{3,16}$/; // формат ника Minecraft

const Field = ({ label, ...props }) => (
  <label className="block space-y-2">
    <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">{label}</span>
    <input {...props}
      className="w-full border border-white/10 bg-black/40 px-4 py-3 font-mono text-sm text-white outline-none transition-colors placeholder:text-zinc-500 focus:border-gold/60" />
  </label>
);

const PayInfo = () => (
  <div className="flex gap-3 border border-gold/30 bg-gold/10 p-4 text-sm text-gold-bright" data-testid="checkout-payment-info">
    <Info size={18} className="mt-0.5 shrink-0" />
    <span>После оформления покажем реквизиты и код заказа. Переведите сумму с кодом в комментарии — товар выдадут после проверки.</span>
  </div>
);

export const CheckoutDialog = ({ open, onOpenChange }) => {
  const { items, total, clear, setOpen: setCartOpen } = useCart();
  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    if (!NICK_RE.test(nickname)) {
      toast.error("Ник: 3–16 символов, латиница, цифры и _");
      return;
    }
    setLoading(true);
    try {
      const payload = {
        nickname,
        email: email || null,
        items: items.map((i) => ({ product_id: i.product.id, quantity: i.qty })),
      };
      const { data } = await axios.post(`${API}/orders`, payload);
      saveMyOrder(data);
      clear();
      onOpenChange(false);
      setCartOpen(false);
      navigate(`/order/${data.id}`);
    } catch {
      toast.error("Не удалось оформить заказ. Попробуйте позже.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto border border-gold/20 bg-[#0B0D12] text-white sm:max-w-lg" data-testid="checkout-dialog" data-lenis-prevent>
          <form onSubmit={submit} className="space-y-5">
            <DialogHeader>
              <DialogTitle className="font-display text-2xl font-black">Оформление заказа</DialogTitle>
              <DialogDescription className="text-zinc-400">Позиций: {items.length}. Итого: <span className="text-gold">{formatPrice(total)}</span></DialogDescription>
            </DialogHeader>
            <PayInfo />
            <Field label="Ник в Minecraft *" value={nickname} onChange={(e) => setNickname(e.target.value)} placeholder="Steve" required data-testid="checkout-nickname-input" />
            <Field label="Email (необязательно)" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@mail.ru" data-testid="checkout-email-input" />
            <button type="submit" disabled={loading || items.length === 0} data-testid="checkout-submit-button"
              className="pixel-btn flex w-full items-center justify-center gap-2 bg-gold py-4 font-display text-sm font-bold uppercase tracking-wider text-black transition-colors hover:bg-gold-bright disabled:opacity-50">
              {loading && <Loader2 size={16} className="animate-spin" />} Оформить заказ
            </button>
          </form>
      </DialogContent>
    </Dialog>
  );
};
