// =============================================================================
// КАРТА: две отдельные области —
//   1) MapViewport — место под будущую интерактивную карту (плейсхолдер)
//   2) MapMenu     — меню сайта карты (перенесено сюда), пункты-заглушки
// Данные — config/mapMenu.js. Никаких выдуманных данных карты.
// =============================================================================
import { ExternalLink, Lock, MapPinned } from "lucide-react";
import { MAP_EMBED_URL, MAP_MENU } from "@/config/mapMenu";
import { PageHeader, Reveal } from "@/components/motion/Reveal";

const MapViewport = () => (
  <div className="relative aspect-[4/5] sm:aspect-[16/10] overflow-hidden border border-white/10 bg-[#0B0D12]" data-testid="map-viewport">
    {MAP_EMBED_URL ? (
      <iframe src={MAP_EMBED_URL} title="Карта сервера" className="h-full w-full" data-testid="map-iframe" />
    ) : (
      <>
        <img src="/images/island.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-20 blur-[2px]" />
        <div className="absolute inset-0 bg-voxel-lg" />
        <div className="scanline absolute inset-x-0 h-24 bg-gradient-to-b from-transparent via-gold/10 to-transparent" />
        {["left-4 top-4 border-l border-t", "right-4 top-4 border-r border-t", "left-4 bottom-4 border-l border-b", "right-4 bottom-4 border-r border-b"].map((c) => (
          <span key={c} className={`absolute h-6 w-6 border-gold ${c}`} />
        ))}
        <div className="relative flex h-full flex-col items-center justify-center gap-5 p-6 text-center" data-testid="map-placeholder">
          <div className="flex h-16 w-16 items-center justify-center border border-gold/40 bg-black/50">
            <MapPinned size={28} className="text-gold" />
          </div>
          <h2 className="font-display text-xl sm:text-3xl font-black text-white">Интерактивная карта<br />скоро появится здесь</h2>
          <p className="max-w-sm text-sm text-zinc-300">Это место зарезервировано под веб-карту мира сервера.</p>
          <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-gold">[ Плейсхолдер ]</span>
        </div>
      </>
    )}
  </div>
);

const MapMenu = () => (
  <aside className="border border-white/10 bg-[#0E1117] p-6" data-testid="map-menu">
    <div className="mb-6 flex items-center justify-between">
      <h2 className="font-display text-lg font-extrabold text-white">Меню карты</h2>
      <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">скоро</span>
    </div>
    <ul className="space-y-2">
      {MAP_MENU.map((item, i) => {
        const enabled = Boolean(item.href);
        const Icon = enabled ? ExternalLink : Lock;
        return (
          <li key={item.id}>
            <a href={enabled ? item.href : undefined} target="_blank" rel="noreferrer" aria-disabled={!enabled}
              data-testid={`map-menu-${item.id}`}
              className={`flex items-center justify-between border border-white/5 px-4 py-4 transition-colors duration-300 ${enabled ? "hover:border-gold/50 hover:text-gold text-white" : "cursor-not-allowed text-zinc-400"}`}>
              <span className="flex items-center gap-4">
                <span className="font-mono text-xs text-gold/80">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-sm">{item.label}</span>
              </span>
              <Icon size={14} />
            </a>
          </li>
        );
      })}
    </ul>
    <p className="mt-6 text-xs leading-relaxed text-zinc-400">
      В будущем пункты меню будут открывать карту. Сейчас это заглушки.
    </p>
  </aside>
);

export default function MapPage() {
  return (
    <main className="mx-auto max-w-7xl px-5 sm:px-10" data-testid="map-page">
      <PageHeader testId="map-header" eyebrow="Мир сервера" title={["Карта"]}
        subtitle="Раздел для веб-карты мира HORIZON SMP. Меню сайта карты вынесено в отдельную область справа." />
      <div className="grid gap-5 lg:grid-cols-12">
        <Reveal className="lg:col-span-8"><MapViewport /></Reveal>
        <Reveal className="lg:col-span-4" delay={0.1}><MapMenu /></Reveal>
      </div>
    </main>
  );
}