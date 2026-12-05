import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, ShoppingBag, UserRound, X } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { NAV_LINKS } from "@/config/site";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";

const CartButton = () => {
  const { count, setOpen } = useCart();
  return <button onClick={() => setOpen(true)} data-testid="cart-drawer-toggle" aria-label="Открыть корзину"
    className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-zinc-200 transition-colors hover:border-gold/50 hover:text-gold">
    <ShoppingBag size={18} />
    {count > 0 && <span data-testid="cart-count-badge" className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 font-mono text-[11px] font-bold text-black">{count}</span>}
  </button>;
};

const AccountButton = () => {
  const { user } = useAuth();
  const count = Number(user?.new_items || 0);
  return <Link to={user ? "/profile" : "/account"} aria-label={user ? "Открыть профиль" : "Войти"} data-testid="account-link"
    className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-zinc-200 transition-colors hover:border-gold/50 hover:text-gold">
    <UserRound size={18} />
    {count > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 font-mono text-[11px] font-bold text-white" data-testid="new-items-badge">{count}</span>}
  </Link>;
};

const linkClass = ({ isActive }) => `relative py-2 font-mono text-xs uppercase tracking-[0.2em] transition-colors duration-300 ${isActive ? "text-gold" : "text-zinc-300 hover:text-white"}`;

export const Navbar = () => {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => { setOpen(false); }, [pathname]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/5 bg-[#08090C]/75 backdrop-blur-xl" data-testid="site-header">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-10">
        <Link to="/" data-testid="header-logo-link"><Logo /></Link>
        <nav className="hidden items-center gap-10 md:flex">{NAV_LINKS.map((link) => <NavLink key={link.path} to={link.path} end className={linkClass} data-testid={link.testId}>{({ isActive }) => <>{link.label}{isActive && <motion.span layoutId="nav-underline" className="absolute -bottom-0.5 left-0 h-px w-full bg-gold" />}</>}</NavLink>)}</nav>
        <div className="flex items-center gap-3">
          <AccountButton /><CartButton />
          <button className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-zinc-200 md:hidden" onClick={() => setOpen((value) => !value)} data-testid="mobile-menu-toggle" aria-label="Меню">{open ? <X size={18} /> : <Menu size={18} />}</button>
        </div>
      </div>
      <AnimatePresence>{open && <motion.nav initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-white/5 bg-[#08090C] md:hidden" data-testid="mobile-menu">
        <div className="flex flex-col px-5 py-4">{NAV_LINKS.map((link) => <NavLink key={link.path} to={link.path} end data-testid={`mobile-${link.testId}`} className={({ isActive }) => `border-b border-white/5 py-4 font-display text-xl font-bold ${isActive ? "text-gold" : "text-white"}`}>{link.label}</NavLink>)}<Link to="/profile" className="border-b border-white/5 py-4 font-display text-xl font-bold text-white">Профиль</Link></div>
      </motion.nav>}</AnimatePresence>
    </header>
  );
};
