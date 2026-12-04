// =============================================================================
// АНИМАЦИИ (framer-motion)
// Reveal      — плавное появление блока при скролле (контент виден и без анимации).
// MaskedLines — построчное «выезжание» текста из маски (заголовок героя).
// =============================================================================
import { motion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];

export const Reveal = ({ children, delay = 0, y = 28, className = "", as = "div" }) => {
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.9, delay, ease: EASE }}
    >
      {children}
    </Tag>
  );
};

// lines: массив строк; каждая строка выезжает из-под маски по очереди.
export const MaskedLines = ({ lines, className = "", lineClassName = "", delay = 0.15 }) => (
  <span className={className}>
    {lines.map((line, i) => (
      <span key={i} className="block overflow-hidden pb-[0.08em]">
        <motion.span
          className={`block ${lineClassName}`}
          initial={{ y: "110%" }}
          animate={{ y: "0%" }}
          transition={{ duration: 1.1, delay: delay + i * 0.14, ease: EASE }}
        >
          {line}
        </motion.span>
      </span>
    ))}
  </span>
);

// Заголовок страницы: eyebrow + маскированный h1 + подзаголовок.
export const PageHeader = ({ eyebrow, title, subtitle, testId }) => (
  <header className="relative pt-36 sm:pt-44 pb-12 sm:pb-16" data-testid={testId}>
    <p className="eyebrow mb-6">{eyebrow}</p>
    <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[0.95] text-white">
      <MaskedLines lines={Array.isArray(title) ? title : [title]} />
    </h1>
    {subtitle && (
      <motion.p
        className="mt-6 max-w-xl text-sm sm:text-base text-zinc-300 leading-relaxed"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6, duration: 0.8 }}
      >
        {subtitle}
      </motion.p>
    )}
  </header>
);