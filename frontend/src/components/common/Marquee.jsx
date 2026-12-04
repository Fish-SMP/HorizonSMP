// Медленная бегущая строка (CSS-анимация .marquee-track в index.css).
// Слова — MARQUEE_WORDS в config/site.js. Список дублируется для бесшовной петли.
import { MARQUEE_WORDS } from "@/config/site";

export const Marquee = () => {
  const row = [...MARQUEE_WORDS, ...MARQUEE_WORDS];
  return (
    <div className="relative overflow-hidden border-y border-gold/10 bg-[#0a0c11] py-6" data-testid="marquee">
      <div className="marquee-track flex w-max">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex shrink-0 items-center" aria-hidden={dup === 1}>
            {row.map((w, i) => (
              <span key={i} className="flex items-center font-display text-2xl sm:text-4xl font-extrabold uppercase tracking-tight">
                <span className={i % 2 ? "text-outline" : "text-white"}>{w}</span>
                <span className="mx-8 inline-block h-3 w-3 bg-gold" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};