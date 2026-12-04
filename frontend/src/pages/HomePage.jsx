// =============================================================================
// ГЛАВНАЯ: герой (маска + параллакс/3D) -> бегущая строка -> о сервере ->
// как подключиться -> бенто-навигация по разделам.
// Все факты о сервере берутся из config/site.js. Не выдумывайте фичи сервера.
// =============================================================================
import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight, Map, ScrollText, ShoppingBag } from "lucide-react";
import { SERVER } from "@/config/site";
import { MaskedLines, Reveal } from "@/components/motion/Reveal";
import { CopyIpButton } from "@/components/common/CopyIpButton";
import { Marquee } from "@/components/common/Marquee";
import { ServerStatus } from "@/components/common/ServerStatus";

const Hero = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "25%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "-30%"]);
  // 3D-наклон фона за курсором (только для указателя мыши)
  const mx = useMotionValue(0), my = useMotionValue(0);
  const rotX = useSpring(useTransform(my, [-0.5, 0.5], [4, -4]), { stiffness: 60, damping: 18 });
  const rotY = useSpring(useTransform(mx, [-0.5, 0.5], [-5, 5]), { stiffness: 60, damping: 18 });
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  return (
    <section ref={ref} onMouseMove={onMove} className="relative min-h-[100svh] overflow-hidden" style={{ perspective: 1200 }} data-testid="home-hero">
      <motion.div className="absolute inset-[-6%]" style={{ y: bgY, rotateX: rotX, rotateY: rotY }}>
        <motion.img src="/images/hero.jpg" alt="" className="h-full w-full object-cover"
          initial={{ scale: 1.25, opacity: 0 }} animate={{ scale: 1.05, opacity: 0.55 }} transition={{ duration: 2.2, ease: [0.22, 1, 0.36, 1] }} />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-b from-[#08090C]/60 via-[#08090C]/30 to-[#08090C]" />
      <div className="absolute inset-0 bg-voxel opacity-40" />
      {/* линия горизонта — фирменный момент */}
      <motion.div className="absolute left-0 top-[62%] h-px w-full bg-gradient-to-r from-transparent via-gold to-transparent"
        initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.8, delay: 0.4, ease: [0.22, 1, 0.36, 1] }} />

      <motion.div style={{ y: textY }} className="relative mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-end px-5 pb-20 pt-32 sm:px-10 sm:pb-28">
        <motion.div className="mb-8 flex flex-wrap items-center gap-x-6 gap-y-4" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <p className="eyebrow">Minecraft · Версия {SERVER.version}</p>
          <ServerStatus />
        </motion.div>
        <h1 className="font-display font-black uppercase leading-[0.85] tracking-tighter text-white text-[14.5vw] sm:text-[13vw] lg:text-[11.5rem]">
          <MaskedLines lines={["Horizon", <span key="smp" className="text-gold">SMP</span>]} delay={0.3} />
        </h1>
        <div className="mt-10 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <motion.p className="max-w-md text-base text-zinc-300 leading-relaxed" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1, duration: 0.8 }}>
            Сервер выживания в Minecraft. Скопируй адрес, зайди в игру — и начни свою историю за горизонтом.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.25, duration: 0.8 }}>
            <CopyIpButton testId="hero-copy-ip-button" />
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
};

const About = () => (
  <section className="mx-auto max-w-7xl px-5 py-28 sm:px-10 sm:py-40" data-testid="home-about">
    <div className="grid gap-12 lg:grid-cols-12">
      <Reveal className="lg:col-span-4"><p className="eyebrow">01 — О сервере</p></Reveal>
      <Reveal className="lg:col-span-8" delay={0.1}>
        <h2 className="font-display text-2xl sm:text-4xl font-extrabold leading-tight text-white">
          HORIZON SMP — это <span className="text-gold">выживание</span> с другими игроками: строй, исследуй мир и играй честно по понятным правилам.
        </h2>
      </Reveal>
    </div>
  </section>
);

const STEPS = [
  { n: "01", t: "Скопируй адрес", d: SERVER.address },
  { n: "02", t: `Запусти Minecraft ${SERVER.version}`, d: "Сетевая игра → Добавить сервер" },
  { n: "03", t: "Подключайся", d: "Вставь адрес и нажми «Подключиться»" },
];

const Connect = () => (
  <section className="mx-auto max-w-7xl px-5 sm:px-10" data-testid="home-connect">
    <Reveal><p className="eyebrow mb-10">02 — Как подключиться</p></Reveal>
    <div className="grid border-t border-white/10 md:grid-cols-3">
      {STEPS.map((s, i) => (
        <Reveal key={s.n} delay={i * 0.1} className="group border-b border-white/10 py-10 md:border-b-0 md:border-r md:px-8 md:first:pl-0 md:last:border-r-0">
          <span className="font-mono text-sm text-gold">{s.n}</span>
          <h3 className="mt-6 font-display text-xl font-bold text-white">{s.t}</h3>
          <p className="mt-3 font-mono text-sm text-zinc-400">{s.d}</p>
        </Reveal>
      ))}
    </div>
    <Reveal className="mt-12"><CopyIpButton testId="connect-copy-ip-button" /></Reveal>
  </section>
);

// Бенто-навигация: 1 большая карточка + 2 малые, выровнены по общей сетке.
const TILES = [
  { to: "/shop", title: "Магазин", text: "Категории, валюты, кейсы и предметы.", icon: ShoppingBag, img: "/images/chest.jpg", big: true, testId: "bento-shop" },
  { to: "/map", title: "Карта", text: "Раздел карты мира и её меню.", icon: Map, img: "/images/island.jpg", testId: "bento-map" },
  { to: "/rules", title: "Правила", text: "Честная игра для всех.", icon: ScrollText, testId: "bento-rules" },
];

const Bento = () => (
  <section className="mx-auto max-w-7xl px-5 py-28 sm:px-10 sm:py-40" data-testid="home-bento">
    <Reveal><p className="eyebrow mb-10">03 — Разделы</p></Reveal>
    <div className="grid gap-4 md:grid-cols-3 md:grid-rows-2 md:h-[620px]">
      {TILES.map((t, i) => (
        <Reveal key={t.to} delay={i * 0.08} className={t.big ? "md:col-span-2 md:row-span-2" : "md:col-span-1"}>
          <Link to={t.to} data-testid={t.testId}
            className="group relative flex h-full min-h-[240px] flex-col justify-end overflow-hidden border border-white/10 bg-[#0E1117] p-7 transition-colors duration-500 hover:border-gold/50">
            {t.img ? (
              <img src={t.img} alt="" className="absolute inset-0 h-full w-full object-cover opacity-40 transition-[transform,opacity] duration-700 group-hover:scale-105 group-hover:opacity-55" />
            ) : (<div className="absolute inset-0 bg-voxel" />)}
            <div className="absolute inset-0 bg-gradient-to-t from-[#08090C] via-[#08090C]/50 to-transparent" />
            <ArrowUpRight className="absolute right-6 top-6 text-gold transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1" />
            <div className="relative">
              <t.icon size={22} className="mb-4 text-gold" />
              <h3 className={`font-display font-black text-white ${t.big ? "text-3xl sm:text-5xl" : "text-2xl"}`}>{t.title}</h3>
              <p className="mt-2 text-sm text-zinc-300">{t.text}</p>
            </div>
          </Link>
        </Reveal>
      ))}
    </div>
  </section>
);

export default function HomePage() {
  return (
    <main data-testid="home-page">
      <Hero />
      <Marquee />
      <About />
      <Connect />
      <Bento />
    </main>
  );
}