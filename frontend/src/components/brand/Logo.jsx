// Логотип HORIZON: пиксельное солнце, встающее над линией горизонта.
// Тот же знак лежит в /public/favicon.svg — меняйте оба вместе.
export const LogoMark = ({ size = 32, className = "" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <rect x="1" y="1" width="30" height="30" rx="3" fill="#0E1117" stroke="#F5B841" strokeOpacity="0.5" />
    {/* пиксельное полусолнце (ступенчатое) */}
    <path
      d="M10 19v-3h2v-2h2v-1h4v1h2v2h2v3z"
      fill="#F5B841"
    />
    {/* лучи */}
    <rect x="15" y="7" width="2" height="3" fill="#F5B841" />
    <rect x="7" y="11" width="2" height="2" fill="#F5B841" opacity="0.7" />
    <rect x="23" y="11" width="2" height="2" fill="#F5B841" opacity="0.7" />
    {/* горизонт */}
    <rect x="5" y="20" width="22" height="2" fill="#FCD34D" />
    <rect x="9" y="24" width="14" height="1.5" fill="#F5B841" opacity="0.45" />
  </svg>
);

export const Logo = () => (
  <span className="flex items-center gap-3">
    <LogoMark size={34} />
    <span className="font-display text-sm font-extrabold tracking-[0.18em] text-white">
      HORIZON<span className="text-gold"> SMP</span>
    </span>
  </span>
);