// Подвал сайта. Контакты не указаны (не предоставлены) — добавьте при необходимости.
import { Link } from "react-router-dom";
import { Logo } from "@/components/brand/Logo";
import { NAV_LINKS, SERVER } from "@/config/site";
import { CopyIpButton } from "@/components/common/CopyIpButton";

export const Footer = () => (
  <footer className="relative mt-32 border-t border-white/5 bg-[#06070a]" data-testid="site-footer">
    <div className="mx-auto max-w-7xl px-5 sm:px-10 py-16">
      <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
        <div className="space-y-5">
          <Logo />
          <p className="max-w-sm text-sm text-zinc-400">
            Сервер выживания Minecraft. Версия {SERVER.version}.
          </p>
          <CopyIpButton compact testId="footer-copy-ip-button" />
        </div>
        <nav className="flex flex-wrap gap-x-8 gap-y-3">
          {NAV_LINKS.map((l) => (
            <Link key={l.path} to={l.path} data-testid={`footer-${l.testId}`}
              className="font-mono text-xs uppercase tracking-[0.2em] text-zinc-400 transition-colors hover:text-gold">
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="mt-14 flex flex-col gap-2 border-t border-white/5 pt-6 text-xs text-zinc-400 sm:flex-row sm:justify-between">
        <span>© {new Date().getFullYear()} {SERVER.name}</span>
        <span>Не является официальным продуктом Minecraft. Не одобрено Mojang или Microsoft.</span>
      </div>
    </div>
  </footer>
);