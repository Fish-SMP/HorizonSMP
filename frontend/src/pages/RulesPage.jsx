// =============================================================================
// ПРАВИЛА: оглавление (desktop, sticky) + список правил + блок баг-репортов.
// Текст правил — config/rules.js.
// =============================================================================
import { Bug, Cpu, EyeOff, Handshake, Megaphone, MessageSquareOff, Shield } from "lucide-react";
import { BUG_REPORT, RULES } from "@/config/rules";
import { SERVER } from "@/config/site";
import { PageHeader, Reveal } from "@/components/motion/Reveal";

const RULE_ICONS = { shield: Shield, "eye-off": EyeOff, megaphone: Megaphone, message: MessageSquareOff, cpu: Cpu, handshake: Handshake };
const num = (i) => String(i + 1).padStart(2, "0");

const RuleCard = ({ rule, index }) => {
  const Icon = RULE_ICONS[rule.icon] || Shield;
  return (
    <Reveal>
      <article id={rule.id} data-testid={`rule-${rule.id}`}
        className="group grid scroll-mt-28 gap-4 border-t border-white/10 py-10 sm:grid-cols-[88px_1fr] sm:gap-8">
        <span className="font-display text-4xl font-black text-outline-gold transition-colors duration-500 group-hover:text-gold">{num(index)}</span>
        <div>
          <h2 className="flex items-center gap-3 font-display text-xl sm:text-2xl font-bold text-white">
            <Icon size={20} className="text-gold" /> {rule.title}
          </h2>
          <p className="mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-zinc-300">{rule.text}</p>
        </div>
      </article>
    </Reveal>
  );
};

const Toc = () => (
  <nav className="sticky top-28 space-y-1" data-testid="rules-toc">
    <p className="eyebrow mb-4">Содержание</p>
    {RULES.map((r, i) => (
      <a key={r.id} href={`#${r.id}`} data-testid={`rules-toc-${r.id}`}
        className="flex gap-3 py-2 text-sm text-zinc-400 transition-colors hover:text-gold">
        <span className="font-mono text-xs text-gold/70">{num(i)}</span>{r.title}
      </a>
    ))}
    <a href="#bug-report" data-testid="rules-toc-bug-report" className="flex gap-3 py-2 text-sm text-zinc-400 transition-colors hover:text-gold">
      <Bug size={14} className="text-gold/70" /> Баг-репорты
    </a>
  </nav>
);

const BugReport = () => (
  <Reveal>
    <section id="bug-report" data-testid="rules-bug-report"
      className="relative mt-10 scroll-mt-28 overflow-hidden border border-gold/30 bg-gold/[0.06] p-8 sm:p-12">
      <div className="absolute inset-0 bg-voxel opacity-50" />
      <div className="relative">
        <Bug size={32} className="text-gold" />
        <h2 className="mt-6 font-display text-2xl sm:text-3xl font-black text-white">{BUG_REPORT.title}</h2>
        <p className="mt-4 max-w-2xl text-sm sm:text-base text-zinc-200 leading-relaxed">{BUG_REPORT.text}</p>
        <p className="mt-6 font-mono text-sm text-gold" data-testid="bug-report-contact">{SERVER.bugReportContact}</p>
      </div>
    </section>
  </Reveal>
);

export default function RulesPage() {
  return (
    <main className="mx-auto max-w-7xl px-5 sm:px-10" data-testid="rules-page">
      <PageHeader testId="rules-header" eyebrow="Свод правил" title={["Правила", "сервера"]}
        subtitle="Простые правила, чтобы игра на HORIZON SMP оставалась честной и приятной для всех." />
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="hidden lg:col-span-3 lg:block"><Toc /></div>
        <div className="lg:col-span-9">
          {RULES.map((r, i) => <RuleCard key={r.id} rule={r} index={i} />)}
          <BugReport />
        </div>
      </div>
    </main>
  );
}