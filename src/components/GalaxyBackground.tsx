import React from 'react';

const STARS = [
  { top: '6%', left: '8%', size: 2, delay: '0s', dur: '3.2s', color: '#fef08a' },
  { top: '11%', left: '22%', size: 2.5, delay: '0.8s', dur: '4.1s', color: '#fde68a' },
  { top: '8%', left: '38%', size: 1.5, delay: '1.5s', dur: '2.9s', color: '#6ee7b7' },
  { top: '14%', left: '54%', size: 2, delay: '0.4s', dur: '3.8s', color: '#5eead4' },
  { top: '7%', left: '68%', size: 2, delay: '1.9s', dur: '3.4s', color: '#fef08a' },
  { top: '12%', left: '84%', size: 2.5, delay: '0.3s', dur: '4.4s', color: '#fbbf24' },
  { top: '18%', left: '93%', size: 1.5, delay: '1.1s', dur: '3.1s', color: '#fbbf24' },
  { top: '24%', left: '14%', size: 2, delay: '2.2s', dur: '3.9s', color: '#fef9c3' },
  { top: '28%', left: '31%', size: 1.5, delay: '0.6s', dur: '2.7s', color: '#34d399' },
  { top: '22%', left: '47%', size: 2, delay: '1.7s', dur: '4.0s', color: '#fde68a' },
  { top: '26%', left: '63%', size: 2.5, delay: '0.2s', dur: '3.5s', color: '#6ee7b7' },
  { top: '31%', left: '78%', size: 1.5, delay: '1.3s', dur: '3.0s', color: '#fef3c7' },
  { top: '36%', left: '6%', size: 2, delay: '2.0s', dur: '4.2s', color: '#fcd34d' },
  { top: '42%', left: '19%', size: 1.5, delay: '0.9s', dur: '2.8s', color: '#5eead4' },
  { top: '39%', left: '42%', size: 2, delay: '1.4s', dur: '3.6s', color: '#a7f3d0' },
  { top: '45%', left: '58%', size: 1.5, delay: '0.5s', dur: '3.3s', color: '#fef08a' },
  { top: '41%', left: '88%', size: 2.5, delay: '2.4s', dur: '4.1s', color: '#34d399' },
  { top: '52%', left: '11%', size: 2, delay: '1.0s', dur: '3.7s', color: '#fef9c3' },
  { top: '56%', left: '27%', size: 2.5, delay: '0.1s', dur: '4.5s', color: '#fbbf24' },
  { top: '51%', left: '49%', size: 1.5, delay: '1.8s', dur: '2.9s', color: '#5eead4' },
  { top: '58%', left: '72%', size: 2, delay: '0.7s', dur: '3.5s', color: '#a7f3d0' },
  { top: '62%', left: '91%', size: 2, delay: '2.1s', dur: '3.8s', color: '#fde68a' },
  { top: '67%', left: '16%', size: 2, delay: '0.4s', dur: '4.0s', color: '#6ee7b7' },
  { top: '71%', left: '34%', size: 1.5, delay: '1.6s', dur: '3.1s', color: '#fef3c7' },
  { top: '69%', left: '55%', size: 2, delay: '2.5s', dur: '3.6s', color: '#2dd4bf' },
  { top: '74%', left: '79%', size: 2.5, delay: '0.8s', dur: '4.3s', color: '#fcd34d' },
  { top: '81%', left: '9%', size: 2, delay: '1.2s', dur: '3.4s', color: '#a7f3d0' },
  { top: '85%', left: '25%', size: 1.5, delay: '0.3s', dur: '2.8s', color: '#fef08a' },
  { top: '82%', left: '44%', size: 2, delay: '1.9s', dur: '4.2s', color: '#34d399' },
  { top: '88%', left: '66%', size: 2, delay: '0.6s', dur: '3.3s', color: '#5eead4' },
  { top: '84%', left: '86%', size: 1.5, delay: '1.5s', dur: '3.9s', color: '#fde68a' },
];

const NOOR_MOTES = [
  { left: '12%', bottom: '8%', size: 6, delay: '0s', dur: '11s' },
  { left: '26%', bottom: '4%', size: 5, delay: '2.4s', dur: '13s' },
  { left: '45%', bottom: '6%', size: 7, delay: '1.2s', dur: '10.5s' },
  { left: '64%', bottom: '10%', size: 5, delay: '3.8s', dur: '12.5s' },
  { left: '82%', bottom: '5%', size: 6, delay: '0.7s', dur: '11.5s' },
  { left: '92%', bottom: '12%', size: 4, delay: '4.5s', dur: '14s' },
];

const IslamicLanternSVG: React.FC<{ idPrefix: string; className?: string }> = ({
  idPrefix,
  className = '',
}) => (
  <svg
    viewBox="0 0 96 200"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id={`${idPrefix}-gold`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="50%" stopColor="#fbbf24" />
        <stop offset="100%" stopColor="#b45309" />
      </linearGradient>
      <radialGradient id={`${idPrefix}-glow`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#fef9c3" stopOpacity="0.95" />
        <stop offset="55%" stopColor="#fbbf24" stopOpacity="0.45" />
        <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Suspension Chain */}
    <line x1="48" y1="0" x2="48" y2="42" stroke={`url(#${idPrefix}-gold)`} strokeWidth="2.2" />
    <circle cx="48" cy="46" r="5" stroke={`url(#${idPrefix}-gold)`} strokeWidth="2" />

    {/* Crown Dome */}
    <path
      d="M30 76 C33 56 42 52 48 50 C54 52 63 56 66 76 Z"
      fill="#064e3b"
      stroke={`url(#${idPrefix}-gold)`}
      strokeWidth="2"
    />
    <rect x="26" y="75" width="44" height="6" rx="3" fill={`url(#${idPrefix}-gold)`} />

    {/* Glowing Core Light Aura */}
    <circle cx="48" cy="108" r="30" fill={`url(#${idPrefix}-glow)`} className="islamic-lantern-flame" />

    {/* Lantern Glass Body */}
    <path
      d="M29 81 L67 81 L74 106 L64 138 L32 138 L22 106 Z"
      fill="rgba(251, 191, 36, 0.16)"
      stroke={`url(#${idPrefix}-gold)`}
      strokeWidth="2.2"
    />
    {/* Arch Lattice Windows inside Lantern */}
    <path
      d="M39 136 L39 98 C39 90 48 87 48 87 C48 87 57 90 57 98 L57 136"
      stroke="#fde68a"
      strokeWidth="1.5"
      opacity="0.85"
    />
    <line x1="48" y1="81" x2="48" y2="138" stroke="#fde68a" strokeWidth="1.2" opacity="0.65" />

    {/* Inner Candle Flame */}
    <path
      d="M48 97 C44 104 43 111 48 117 C53 111 52 104 48 97 Z"
      fill="#fef08a"
      className="islamic-lantern-flame"
    />

    {/* Base Finial */}
    <rect x="30" y="138" width="36" height="6" rx="3" fill={`url(#${idPrefix}-gold)`} />
    <path
      d="M36 144 L60 144 L48 164 Z"
      fill="#064e3b"
      stroke={`url(#${idPrefix}-gold)`}
      strokeWidth="1.8"
    />
    <circle cx="48" cy="171" r="3.5" fill="#fde68a" />
  </svg>
);

const GirihMandalaSVG: React.FC<{ idPrefix: string; className?: string }> = ({
  idPrefix,
  className = '',
}) => (
  <svg
    viewBox="0 0 240 240"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id={`${idPrefix}-stroke`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fde68a" stopOpacity="0.65" />
        <stop offset="50%" stopColor="#34d399" stopOpacity="0.45" />
        <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.6" />
      </linearGradient>
    </defs>
    <circle cx="120" cy="120" r="108" stroke={`url(#${idPrefix}-stroke)`} strokeWidth="1" strokeDasharray="4 6" />
    <circle cx="120" cy="120" r="88" stroke={`url(#${idPrefix}-stroke)`} strokeWidth="1.3" />
    {/* Outer 8-Point Rub el Hizb */}
    <rect x="44" y="44" width="152" height="152" stroke={`url(#${idPrefix}-stroke)`} strokeWidth="1.4" />
    <rect
      x="44"
      y="44"
      width="152"
      height="152"
      transform="rotate(45 120 120)"
      stroke={`url(#${idPrefix}-stroke)`}
      strokeWidth="1.4"
    />
    {/* Inner 8-Point Star */}
    <rect x="68" y="68" width="104" height="104" stroke="#fbbf24" strokeOpacity="0.45" strokeWidth="1.2" />
    <rect
      x="68"
      y="68"
      width="104"
      height="104"
      transform="rotate(45 120 120)"
      stroke="#34d399"
      strokeOpacity="0.45"
      strokeWidth="1.2"
    />
    <circle cx="120" cy="120" r="34" stroke="#fde68a" strokeOpacity="0.55" strokeWidth="1.4" />
    <circle cx="120" cy="120" r="10" fill="#fbbf24" fillOpacity="0.35" />
  </svg>
);

const HilalCrescentSVG: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 180 180"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="hilal-gold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fef9c3" />
        <stop offset="48%" stopColor="#fde047" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
      <radialGradient id="hilal-halo" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.28" />
        <stop offset="60%" stopColor="#10b981" stopOpacity="0.1" />
        <stop offset="100%" stopColor="transparent" />
      </radialGradient>
    </defs>
    <circle cx="90" cy="90" r="82" fill="url(#hilal-halo)" />
    {/* Graceful Crescent Moon */}
    <path
      d="M108 32 C68 34 38 66 40 105 C42 142 74 166 112 158 C84 156 64 134 64 102 C64 68 83 44 108 32 Z"
      fill="url(#hilal-gold)"
    />
    {/* 8-Point Rub el Hizb Companion Star */}
    <g transform="translate(124, 72)">
      <rect x="-9" y="-9" width="18" height="18" fill="#fef08a" opacity="0.92" />
      <rect x="-9" y="-9" width="18" height="18" transform="rotate(45)" fill="#fde047" opacity="0.92" />
      <circle cx="0" cy="0" r="4" fill="#ffffff" />
    </g>
  </svg>
);

export const GalaxyBackground: React.FC<{ enabled?: boolean }> = ({ enabled = true }) => {
  if (!enabled) {
    return (
      <div
        id="galaxy-bg-container"
        data-effects="off"
        aria-hidden="true"
        className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none"
      >
        <div className="galaxy-nebula-bg" />
      </div>
    );
  }

  return (
    <div
      id="galaxy-bg-container"
      data-effects="on"
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none"
    >
      {/* Deep Mosque Emerald-Teal & Gold Backdrop */}
      <div className="galaxy-nebula-bg" />

      {/* Emerald & Golden Noor Aurora Clouds */}
      <div className="nebula-aurora-1" />
      <div className="nebula-aurora-2" />

      {/* Islamic 8-Pointed Geometric Girih Lattice */}
      <div className="galaxy-grid-overlay" />

      {/* Rotating Islamic Geometric Mandalas */}
      <div
        data-testid="islamic-mandala-primary"
        className="hidden sm:block absolute -top-20 -left-20 w-72 h-72 lg:w-96 lg:h-96 opacity-35 islamic-mandala-cw"
      >
        <GirihMandalaSVG idPrefix="girih-tl" className="w-full h-full" />
      </div>

      <div
        data-testid="islamic-mandala-secondary"
        className="hidden md:block absolute -bottom-24 -right-24 w-80 h-80 lg:w-[26rem] lg:h-[26rem] opacity-30 islamic-mandala-ccw"
      >
        <GirihMandalaSVG idPrefix="girih-br" className="w-full h-full" />
      </div>

      {/* Twinkling Starfield */}
      {STARS.map((st, idx) => (
        <span
          key={idx}
          className="galaxy-star"
          style={{
            top: st.top,
            left: st.left,
            width: `${st.size}px`,
            height: `${st.size}px`,
            backgroundColor: st.color,
            boxShadow: `0 0 ${st.size * 3.5}px ${st.color}`,
            animationDelay: st.delay,
            animationDuration: st.dur,
          }}
        />
      ))}

      {/* Sparkling 8-Pointed Rub el Hizb Accent Stars */}
      {[
        { top: '16%', left: '28%', color: '#fde047', delay: '0.5s' },
        { top: '24%', left: '72%', color: '#34d399', delay: '1.8s' },
        { top: '64%', left: '22%', color: '#fbbf24', delay: '1.1s' },
        { top: '76%', left: '84%', color: '#6ee7b7', delay: '2.3s' },
      ].map((sp, i) => (
        <svg
          key={i}
          width="16"
          height="16"
          viewBox="0 0 24 24"
          className="galaxy-star"
          style={{ top: sp.top, left: sp.left, animationDelay: sp.delay, animationDuration: '4.4s' }}
        >
          <rect x="6" y="6" width="12" height="12" fill={sp.color} opacity="0.85" />
          <rect x="6" y="6" width="12" height="12" transform="rotate(45 12 12)" fill={sp.color} opacity="0.85" />
        </svg>
      ))}

      {/* Gently Rising Golden Noor Light Motes */}
      {NOOR_MOTES.map((mote, i) => (
        <span
          key={i}
          className="islamic-noor-mote"
          style={{
            left: mote.left,
            bottom: mote.bottom,
            width: `${mote.size}px`,
            height: `${mote.size}px`,
            animationDelay: mote.delay,
            animationDuration: mote.dur,
          }}
        />
      ))}

      {/* Golden Shooting Stars */}
      <span className="shooting-star shooting-star-1" />
      <span className="shooting-star shooting-star-2" />
      <span className="shooting-star shooting-star-3" />

      {/* Gently Swinging Golden Islamic Lanterns (Fanous) in wide outer gutters */}
      <div
        data-testid="islamic-lantern-left"
        className="hidden 2xl:block absolute top-14 left-4 w-16 opacity-75 islamic-lantern-swing"
      >
        <IslamicLanternSVG
          idPrefix="fanous-left"
          className="w-full h-auto drop-shadow-[0_12px_28px_rgba(251,191,36,0.28)]"
        />
      </div>

      <div
        data-testid="islamic-lantern-right"
        className="hidden 2xl:block absolute top-14 right-44 w-12 opacity-65 islamic-lantern-swing-slow"
      >
        <IslamicLanternSVG
          idPrefix="fanous-right"
          className="w-full h-auto drop-shadow-[0_10px_22px_rgba(251,191,36,0.22)]"
        />
      </div>

      {/* Serene Glowing Crescent Moon (Hilal) & Companion Star (Upper Right) */}
      <div
        data-testid="islamic-hilal-moon"
        className="absolute top-24 right-2 sm:top-20 sm:right-6 lg:right-8 w-24 sm:w-32 lg:w-36 opacity-35 sm:opacity-65 islamic-hilal-float"
      >
        <HilalCrescentSVG className="w-full h-auto drop-shadow-[0_14px_34px_rgba(251,191,36,0.28)]" />
      </div>

      {/* Subtle Islamic Mosque Dome Skyline Horizon along bottom edge */}
      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="hidden sm:block absolute bottom-0 inset-x-0 w-full h-20 opacity-20"
      >
        <path
          className="islamic-skyline-path"
          d="M0 120 L0 104 L120 104 C135 76 165 66 180 48 C195 66 225 76 240 104 L380 104 L390 58 L398 44 L406 58 L416 104 L590 104 C625 60 680 42 720 18 C760 42 815 60 850 104 L1024 104 L1034 58 L1042 44 L1050 58 L1060 104 L1200 104 C1215 76 1245 66 1260 48 C1275 66 1305 76 1320 104 L1440 104 L1440 120 Z"
          fill="#052e2b"
          stroke="rgba(251, 191, 36, 0.25)"
          strokeWidth="1.2"
        />
      </svg>
    </div>
  );
};
