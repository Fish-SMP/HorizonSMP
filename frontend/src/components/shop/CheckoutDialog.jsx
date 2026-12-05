// Checkout uses the Minecraft nickname linked to the signed-in account.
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

const PayInfo = () => (
  <div className="flex gap-3 border border-gold/30 bg-gold/10 p-4 text-sm text-gold-bright"><Info size={18} className="mt-0.5 shrink-0" />
    <span>Заказ будет оформлен на игровой ник из вашего профиля. После оформления покажем QR-код и код заказа. Переведите точную сумму с кодом в комментарии — заказ появится в профиле после проверки оплаты.</span></div>
);

export const CheckoutDialog = ({ open, onOpenChange }) => {
  const { items, total, clear, setOpen: setCartOpen } = useCart();
  const { token, headers, user } = useAuth();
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
    setLoading(true);
    try {
      const payload = { items: items.map((item) => ({ product_id: item.product.id, quantity: item.qty })) };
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
            <DialogDescription className="text-zinc-400">Игрок: <span className="text-white">{user?.nickname || "—"}</span>. Позиций: {items.length}. Итого: <span className="text-gold">{formatPrice(total)}</span></DialogDescription></DialogHeader>
          <PayInfo />
          <button type="submit" disabled={loading || items.length === 0 || !user?.nickname} data-testid="checkout-submit-button" className="pixel-btn flex w-full items-center justify-center gap-2 bg-gold py-4 font-display text-sm font-bold uppercase tracking-wider text-black transition-colors hover:bg-gold-bright disabled:opacity-50">
            {loading && <Loader2 size={16} className="animate-spin" />} Оформить заказ
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
