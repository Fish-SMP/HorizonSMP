// Выдвижная корзина (shadcn Sheet). Кнопка «Оформить» открывает CheckoutDialog.
import { useState } from "react";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { formatPrice } from "@/config/shopProducts";
import { useCart } from "@/context/CartContext";
import { CheckoutDialog } from "@/components/shop/CheckoutDialog";

const CartLine = ({ product, qty }) => {
  const { setQty, remove } = useCart();
  return (
    <li className="flex gap-4 border-b border-white/5 py-4" data-testid={`cart-item-${product.id}`}>
      <div className="h-14 w-14 shrink-0 bg-voxel border border-white/10" />
      <div className="flex flex-1 flex-col gap-2">
        <div className="flex justify-between gap-2">
          <span className="font-display text-sm font-bold text-white">{product.name}</span>
          <button onClick={() => remove(product.id)} aria-label="Удалить" data-testid={`cart-remove-${product.id}`}
            className="text-zinc-400 transition-colors hover:text-red-400"><Trash2 size={15} /></button>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center border border-white/10">
            <button onClick={() => setQty(product.id, qty - 1)} data-testid={`cart-decrease-${product.id}`} className="p-1.5 text-zinc-300 hover:text-gold"><Minus size={13} /></button>
            <span className="w-8 text-center font-mono text-sm text-white" data-testid={`cart-qty-${product.id}`}>{qty}</span>
            <button onClick={() => setQty(product.id, qty + 1)} data-testid={`cart-increase-${product.id}`} className="p-1.5 text-zinc-300 hover:text-gold"><Plus size={13} /></button>
          </div>
          <span className="font-mono text-sm text-gold">{formatPrice(product.price)}</span>
        </div>
      </div>
    </li>
  );
};

export const CartDrawer = () => {
  const { items, total, open, setOpen } = useCart();
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  return (
    <>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="flex w-full flex-col border-l border-gold/15 bg-[#0B0D12] text-white sm:max-w-md" data-testid="cart-drawer">
          <SheetHeader>
            <SheetTitle className="font-display text-2xl font-black text-white">Корзина</SheetTitle>
            <SheetDescription className="text-zinc-400">Все товары оформляются одним заказом.</SheetDescription>
          </SheetHeader>

          {items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center" data-testid="cart-empty">
              <ShoppingBag size={40} className="text-gold/60" strokeWidth={1.2} />
              <p className="text-sm text-zinc-400">Корзина пуста</p>
            </div>
          ) : (
            <>
              <ul className="-mx-2 flex-1 overflow-y-auto px-2" data-lenis-prevent>
                {items.map((i) => <CartLine key={i.product.id} {...i} />)}
              </ul>
              <div className="space-y-4 border-t border-white/10 pt-5">
                <div className="flex justify-between font-mono text-sm">
                  <span className="text-zinc-400">Итого</span>
                  <span className="text-lg text-gold" data-testid="cart-total">{formatPrice(total)}</span>
                </div>
                <button onClick={() => setCheckoutOpen(true)} data-testid="cart-checkout-button"
                  className="pixel-btn w-full bg-gold py-4 font-display text-sm font-bold uppercase tracking-wider text-black transition-colors duration-300 hover:bg-gold-bright">
                  Оформить заказ
                </button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
      <CheckoutDialog open={checkoutOpen} onOpenChange={setCheckoutOpen} />
    </>
  );
};
