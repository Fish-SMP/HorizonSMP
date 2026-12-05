// ЕДИНОЕ ОФОРМЛЕНИЕ ЗАКАЗА: ручная оплата по СБП, заказ привязывается к аккаунту.
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Info, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formatPrice } from "@/config/shopProducts";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { API, saveMyOrder } from "@/hooks/useCatalog";

const NICK_RE = /^[A-Za-z0-9_]{3,16}$/;
const Field = ({ label, ...props }) => (
  <label className="block space-y-2"><span className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">{label}</span>
    <input {...props} className="w-full border border-white/10 bg-black/40 px-4 py-3 font-mono text-sm text-white outline-none transition-colors placeholder:text-zinc-500 focus:border-gold/60" /></label>
);
const PayInfo = () => (
  <div className="flex gap-3 border border-gold/30 bg-gold/10 p-4 text-sm text-gold-bright"><Info size={18} className="mt-0.5 shrink-0" />
    <span>После оформления покажем QR-код и код заказа. Переведите точную сумму с кодом в комментарии — заказ появится в профиле после проверки оплаты.</span></div>
);

export const CheckoutDialog = ({ open, onOpenChange }) => {
  const { items, total, clear, setOpen: setCartOpen } = useCart();
  const { token, headers } = useAuth();
  const [nickname, setNickname] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    if (!token) {
      onOpenChange(false);
      toast.error("Сначала войдите или создайте аккаунт");
      navigate("/account");
      return;
    }
    if (!NICK_RE.test(nickname)) { toast.error("Ник: 3–16 символов, латиница, цифры и _"); return; }
    setLoading(true);
    try {
      const payload = { nickname, items: items.map((item) => ({ product_id: item.product.id, quantity: item.qty })) };
      const { data } = await axios.post(`${API}/orders`, payload, { headers });
      saveMyOrder(data);
      clear();
      onOpenChange(false);
      setCartOpen(false);
      navigate(`/order/${data.id}`);
    } catch (error) {
      toast.error(error.response?.data?.detail || "Не удалось оформить заказ. Попробуйте позже.");
    } finally { setLoading(false); }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto border border-gold/20 bg-[#0B0D12] text-white sm:max-w-lg" data-testid="checkout-dialog" data-lenis-prevent>
        <form onSubmit={submit} className="space-y-5">
          <DialogHeader><DialogTitle className="font-display text-2xl font-black">Оформление заказа</DialogTitle>
            <DialogDescription className="text-zinc-400">Позиций: {items.length}. Итого: <span className="text-gold">{formatPrice(total)}</span></DialogDescription></DialogHeader>
          <PayInfo />
          <Field label="Ник в Minecraft *" value={nickname} onChange={(event) => setNickname(event.target.value)} placeholder="Steve" required data-testid="checkout-nickname-input" />
          <button type="submit" disabled={loading || items.length === 0} data-testid="checkout-submit-button" className="pixel-btn flex w-full items-center justify-center gap-2 bg-gold py-4 font-display text-sm font-bold uppercase tracking-wider text-black transition-colors hover:bg-gold-bright disabled:opacity-50">
            {loading && <Loader2 size={16} className="animate-spin" />} Оформить заказ
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
