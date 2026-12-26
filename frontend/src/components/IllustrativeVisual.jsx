/**
 * Bright, studio-lit commercial product illustrations for categories that do not
 * yet have real uploaded shop photographs.
 * Kept intentionally clean, unbranded, and visually distinct from real photos,
 * and can be replaced anytime via the owner admin dashboard.
 */

const STUDIO_THEMES = {
  'illus-lighting': {
    bg: 'from-[#FFF9E6] via-[#F7F9FC] to-[#E6EEF8]',
    accent: '#FFC400',
    label: 'LED & Lighting',
  },
  'illus-locks': {
    bg: 'from-[#EEF2F7] via-[#F8FAFC] to-[#E2E8F0]',
    accent: '#D49A00',
    label: 'Locks & Security',
  },
  'illus-bathroom': {
    bg: 'from-[#EAF5FB] via-[#F4F8FC] to-[#DDEAF5]',
    accent: '#0E7490',
    label: 'Bath Fittings',
  },
  'illus-taps': {
    bg: 'from-[#EDF4F9] via-[#F6F9FC] to-[#DFE8F2]',
    accent: '#102F68',
    label: 'Taps & Valves',
  },
  'illus-brushes': {
    bg: 'from-[#FFF6E5] via-[#FAFBFD] to-[#EBF0F7]',
    accent: '#E07A00',
    label: 'Brushes & Rollers',
  },
  'illus-welding': {
    bg: 'from-[#ECEFF4] via-[#E2E7EF] to-[#D4DCE7]',
    accent: '#D97706',
    label: 'Welding Gear',
  },
  'illus-seeds': {
    bg: 'from-[#F1F8EC] via-[#F9FBF7] to-[#E5F0DC]',
    accent: '#2F7A3E',
    label: 'Seeds & Agri',
  },
  'illus-pesticides': {
    bg: 'from-[#ECF7F2] via-[#F7FBF9] to-[#DCECE4]',
    accent: '#1F6F54',
    label: 'Crop Care',
  },
}

function ProductArtwork({ imageKey }) {
  switch (imageKey) {
    case 'illus-locks':
      return (
        <svg viewBox="0 0 240 160" className="h-full w-full drop-shadow-[0_12px_18px_rgba(16,47,104,0.18)]">
          <defs>
            <linearGradient id="brassLock" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFE173" />
              <stop offset="48%" stopColor="#E6B01E" />
              <stop offset="100%" stopColor="#9A6D08" />
            </linearGradient>
            <linearGradient id="steelShackle" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#94A3B8" />
              <stop offset="45%" stopColor="#F1F5F9" />
              <stop offset="100%" stopColor="#64748B" />
            </linearGradient>
            <linearGradient id="steelHandle" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="50%" stopColor="#94A3B8" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
          </defs>
          {/* Soft floor shadow */}
          <ellipse cx="100" cy="134" rx="46" ry="8" fill="#102F68" opacity="0.12" />
          <ellipse cx="168" cy="128" rx="42" ry="7" fill="#102F68" opacity="0.1" />
          {/* Door lever plate */}
          <rect x="148" y="34" width="38" height="90" rx="8" fill="url(#steelHandle)" stroke="#64748B" strokeWidth="1" />
          <circle cx="167" cy="48" r="3" fill="#334155" />
          <circle cx="167" cy="110" r="3" fill="#334155" />
          <rect x="157" y="64" width="52" height="14" rx="7" fill="url(#steelShackle)" stroke="#64748B" strokeWidth="0.8" />
          <ellipse cx="167" cy="92" rx="4" ry="5" fill="#1E293B" />
          <rect x="165.5" y="92" width="3" height="10" rx="1" fill="#1E293B" />
          {/* Padlock shackle */}
          <path d="M74 72 V50 A22 22 0 0 1 118 50 V72" fill="none" stroke="url(#steelShackle)" strokeWidth="10" strokeLinecap="round" />
          {/* Brass padlock body */}
          <rect x="62" y="68" width="68" height="62" rx="10" fill="url(#brassLock)" stroke="#9A6D08" strokeWidth="1" />
          <rect x="69" y="74" width="12" height="50" rx="4" fill="#FFFFFF" opacity="0.22" />
          <circle cx="96" cy="94" r="7" fill="#3D2B05" />
          <rect x="93" y="96" width="6" height="16" rx="2" fill="#3D2B05" />
          {/* Small brass key */}
          <g transform="translate(132,102) rotate(28)">
            <circle cx="0" cy="0" r="10" fill="url(#brassLock)" stroke="#9A6D08" strokeWidth="1" />
            <circle cx="0" cy="0" r="3.5" fill="#EEF2F7" />
            <rect x="8" y="-3" width="28" height="6" rx="2" fill="url(#brassLock)" />
            <rect x="24" y="2" width="4" height="6" fill="#9A6D08" />
            <rect x="30" y="2" width="4" height="5" fill="#9A6D08" />
          </g>
        </svg>
      )
    case 'illus-lighting':
      return (
        <svg viewBox="0 0 240 160" className="h-full w-full drop-shadow-[0_12px_20px_rgba(16,47,104,0.16)]">
          <defs>
            <radialGradient id="bulbGlow" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#FFF7B2" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#FFC400" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#FFC400" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="glassBulb" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="70%" stopColor="#F1F5F9" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>
            <linearGradient id="metalBase" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#64748B" />
              <stop offset="45%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
          </defs>
          <circle cx="118" cy="64" r="56" fill="url(#bulbGlow)" />
          <ellipse cx="120" cy="136" rx="68" ry="8" fill="#102F68" opacity="0.1" />
          {/* LED Batten tube */}
          <g transform="translate(26,112) rotate(-7)">
            <rect x="0" y="0" width="184" height="16" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
            <rect x="0" y="1" width="14" height="14" rx="4" fill="#102F68" />
            <rect x="170" y="1" width="14" height="14" rx="4" fill="#102F68" />
            <rect x="20" y="5" width="144" height="4" rx="2" fill="#FFF7B2" opacity="0.9" />
          </g>
          {/* Main glowing LED bulb */}
          <path d="M90 66 C90 42 146 42 146 66 C146 82 134 90 132 102 H104 C102 90 90 82 90 66 Z" fill="#FFFDE7" stroke="#EAB308" strokeWidth="1.2" />
          <ellipse cx="108" cy="58" rx="7" ry="12" fill="#FFFFFF" opacity="0.8" transform="rotate(-18 108 58)" />
          <rect x="104" y="100" width="28" height="10" rx="3" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="0.8" />
          <rect x="107" y="109" width="22" height="11" rx="3" fill="url(#metalBase)" />
          {/* Side bulb */}
          <g transform="translate(-44,18) scale(0.76)">
            <path d="M92 66 C92 42 144 42 144 66 C144 82 132 90 130 102 H106 C104 90 92 82 92 66 Z" fill="url(#glassBulb)" stroke="#CBD5E1" strokeWidth="1.2" />
            <rect x="106" y="100" width="24" height="12" rx="3" fill="url(#metalBase)" />
          </g>
          {/* Warm side bulb */}
          <g transform="translate(88,18) scale(0.76)">
            <path d="M92 66 C92 42 144 42 144 66 C144 82 132 90 130 102 H106 C104 90 92 82 92 66 Z" fill="url(#glassBulb)" stroke="#CBD5E1" strokeWidth="1.2" />
            <rect x="106" y="100" width="24" height="12" rx="3" fill="url(#metalBase)" />
          </g>
        </svg>
      )
    case 'illus-bathroom':
      return (
        <svg viewBox="0 0 240 160" className="h-full w-full drop-shadow-[0_12px_18px_rgba(16,47,104,0.16)]">
          <defs>
            <linearGradient id="chrome" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F8FAFC" />
              <stop offset="45%" stopColor="#CBD5E1" />
              <stop offset="78%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#64748B" />
            </linearGradient>
          </defs>
          <ellipse cx="120" cy="136" rx="74" ry="8" fill="#102F68" opacity="0.1" />
          {/* Overhead Rain Shower Head */}
          <path d="M62 28 H102 C110 28 114 32 114 40 V50" fill="none" stroke="url(#chrome)" strokeWidth="8" strokeLinecap="round" />
          <path d="M74 56 Q114 44 154 56 L148 64 Q114 58 80 64 Z" fill="url(#chrome)" stroke="#64748B" strokeWidth="1" />
          {/* Water droplets */}
          {[88, 100, 114, 128, 140].map((x, idx) => (
            <g key={x} fill="#38BDF8" opacity="0.7">
              <ellipse cx={x} cy={78 + (idx % 2) * 8} rx="2" ry="4.5" />
              <ellipse cx={x} cy={100 + ((idx + 1) % 2) * 9} rx="2" ry="4.5" />
            </g>
          ))}
          {/* Towel Ring */}
          <circle cx="182" cy="96" r="24" fill="none" stroke="url(#chrome)" strokeWidth="6" />
          <rect x="174" y="64" width="16" height="14" rx="4" fill="url(#chrome)" stroke="#64748B" strokeWidth="0.8" />
          {/* Soap tray */}
          <rect x="34" y="102" width="54" height="14" rx="7" fill="url(#chrome)" stroke="#64748B" strokeWidth="0.9" />
          <rect x="44" y="92" width="34" height="12" rx="6" fill="#E0F2FE" stroke="#7DD3FC" strokeWidth="1" />
        </svg>
      )
    case 'illus-taps':
      return (
        <svg viewBox="0 0 240 160" className="h-full w-full drop-shadow-[0_12px_18px_rgba(16,47,104,0.16)]">
          <defs>
            <linearGradient id="tapChrome" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="45%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#64748B" />
            </linearGradient>
            <linearGradient id="valveBrass" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFE173" />
              <stop offset="55%" stopColor="#D49A00" />
              <stop offset="100%" stopColor="#854D0E" />
            </linearGradient>
          </defs>
          <ellipse cx="120" cy="136" rx="76" ry="8" fill="#102F68" opacity="0.11" />
          {/* Wall flange & Chrome Tap */}
          <rect x="44" y="54" width="14" height="44" rx="5" fill="url(#tapChrome)" stroke="#64748B" strokeWidth="0.8" />
          <path d="M56 66 H120 C138 66 146 74 146 92 V102 H130 V92 C130 84 126 80 116 80 H56 Z" fill="url(#tapChrome)" stroke="#64748B" strokeWidth="1" />
          <rect x="90" y="42" width="16" height="24" rx="4" fill="url(#tapChrome)" stroke="#64748B" strokeWidth="0.8" />
          <path d="M74 44 C82 34 114 34 124 44 Z" fill="url(#tapChrome)" stroke="#64748B" strokeWidth="0.9" />
          {/* Drop */}
          <path d="M138 106 C133 114 132 119 138 124 C144 119 143 114 138 106 Z" fill="#0EA5E9" opacity="0.82" />
          {/* Brass Gate Valve */}
          <g transform="translate(154,78)">
            <rect x="0" y="20" width="52" height="24" rx="6" fill="url(#valveBrass)" stroke="#854D0E" strokeWidth="1" />
            <rect x="20" y="2" width="12" height="22" rx="3" fill="url(#valveBrass)" />
            <rect x="4" y="-4" width="44" height="8" rx="4" fill="#102F68" />
          </g>
        </svg>
      )
    case 'illus-brushes':
      return (
        <svg viewBox="0 0 240 160" className="h-full w-full drop-shadow-[0_12px_18px_rgba(16,47,104,0.16)]">
          <defs>
            <linearGradient id="woodHandle" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#B45309" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#92400E" />
            </linearGradient>
          </defs>
          <ellipse cx="120" cy="136" rx="80" ry="8" fill="#102F68" opacity="0.1" />
          {/* Paint Roller */}
          <g transform="translate(114,28) rotate(12)">
            <rect x="0" y="0" width="76" height="32" rx="14" fill="#FFC400" stroke="#CA8A04" strokeWidth="1.2" />
            <rect x="8" y="4" width="60" height="8" rx="4" fill="#FFFFFF" opacity="0.35" />
            <path d="M76 16 H88 V44 H38 V66" fill="none" stroke="#64748B" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="30" y="64" width="16" height="44" rx="7" fill="#102F68" />
          </g>
          {/* Paint Brush */}
          <g transform="translate(46,34) rotate(-14)">
            <rect x="10" y="68" width="24" height="54" rx="10" fill="url(#woodHandle)" stroke="#78350F" strokeWidth="0.9" />
            <circle cx="22" cy="110" r="3" fill="#FFF6E5" />
            <rect x="2" y="46" width="40" height="24" rx="3" fill="#CBD5E1" stroke="#64748B" strokeWidth="0.9" />
            <path d="M2 46 L0 12 H44 L42 46 Z" fill="#FDE68A" stroke="#D97706" strokeWidth="0.8" />
            {[10, 18, 26, 34].map((x) => (
              <line key={x} x1={x} y1="14" x2={x} y2="44" stroke="#B45309" strokeWidth="1" opacity="0.45" />
            ))}
          </g>
          {/* Putty Knife */}
          <g transform="translate(88,104) rotate(-8)">
            <path d="M26 0 L52 -16 L60 22 L28 18 Z" fill="#E2E8F0" stroke="#64748B" strokeWidth="1" />
            <rect x="-12" y="4" width="40" height="12" rx="5" fill="#102F68" />
          </g>
        </svg>
      )
    case 'illus-welding':
      return (
        <svg viewBox="0 0 240 160" className="h-full w-full drop-shadow-[0_12px_18px_rgba(16,47,104,0.18)]">
          <ellipse cx="120" cy="136" rx="78" ry="8" fill="#102F68" opacity="0.14" />
          {/* Bundle of Welding Electrodes */}
          <g transform="translate(36,68) rotate(-18)">
            {[0, 9, 18, 27].map((y) => (
              <g key={y}>
                <rect x="0" y={y} width="136" height="6" rx="3" fill="#64748B" />
                <rect x="122" y={y + 1} width="16" height="4" rx="2" fill="#CBD5E1" />
              </g>
            ))}
            <rect x="38" y="-3" width="12" height="39" rx="3" fill="#FFC400" stroke="#A16207" strokeWidth="0.8" />
          </g>
          {/* Electrode Holder */}
          <g transform="translate(120,76) rotate(22)">
            <rect x="0" y="14" width="66" height="18" rx="8" fill="#172033" />
            <rect x="-26" y="4" width="34" height="12" rx="4" fill="#FFC400" stroke="#854D0E" strokeWidth="0.8" />
            <rect x="-22" y="18" width="28" height="10" rx="3" fill="#CA8A04" />
          </g>
          {/* Clean weld spark star */}
          <g transform="translate(106,62)">
            <path d="M0 -14 L3 -3 L14 0 L3 3 L0 14 L-3 3 L-14 0 L-3 -3 Z" fill="#FFC400" />
            <circle cx="0" cy="0" r="4" fill="#FFFFFF" />
          </g>
        </svg>
      )
    case 'illus-seeds':
      return (
        <svg viewBox="0 0 240 160" className="h-full w-full drop-shadow-[0_12px_18px_rgba(22,101,52,0.14)]">
          <ellipse cx="120" cy="136" rx="76" ry="8" fill="#14532D" opacity="0.12" />
          {/* Kraft Seed Pouch */}
          <path d="M74 42 L134 42 L144 128 L64 128 Z" fill="#D6A96E" stroke="#9A6E3A" strokeWidth="1.2" />
          <path d="M74 42 L104 54 L134 42" fill="#C4955A" />
          <rect x="82" y="72" width="44" height="28" rx="6" fill="#F9FBF7" opacity="0.88" />
          <path d="M104 92 V78" stroke="#2F7A3E" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M104 86 C94 84 94 75 104 80" fill="#4ADE80" />
          <path d="M104 82 C114 80 114 71 104 76" fill="#22C55E" />
          {/* Fresh green sprout */}
          <g transform="translate(166,108)">
            <path d="M-20 18 Q0 -2 20 18 Z" fill="#7C5332" />
            <path d="M0 10 V-18" stroke="#15803D" strokeWidth="4" strokeLinecap="round" />
            <path d="M0 -8 C-18 -14 -20 -30 -2 -22" fill="#22C55E" />
            <path d="M0 -14 C18 -20 20 -36 2 -28" fill="#4ADE80" />
          </g>
          {/* Scattered golden seeds */}
          {[
            [42, 122], [52, 114], [58, 126], [148, 126], [156, 118],
          ].map(([cx, cy], i) => (
            <ellipse key={i} cx={cx} cy={cy} rx="5" ry="3.2" fill="#CA8A04" transform={`rotate(${i * 35} ${cx} ${cy})`} />
          ))}
        </svg>
      )
    case 'illus-pesticides':
      return (
        <svg viewBox="0 0 240 160" className="h-full w-full drop-shadow-[0_12px_18px_rgba(22,101,52,0.14)]">
          <ellipse cx="120" cy="136" rx="74" ry="8" fill="#14532D" opacity="0.12" />
          {/* Garden Pump Sprayer Bottle */}
          <rect x="82" y="58" width="58" height="72" rx="18" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.2" />
          <rect x="82" y="88" width="58" height="24" fill="#1F6F54" opacity="0.16" />
          <rect x="97" y="42" width="28" height="18" rx="4" fill="#1F6F54" />
          <path d="M97 48 H66 L62 42" fill="none" stroke="#1F6F54" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="114" y="34" width="28" height="10" rx="5" fill="#15803D" />
          {/* Fresh Leaf */}
          <g transform="translate(158,108)">
            <path d="M0 22 C-4 -10 18 -34 38 -36 C38 -10 18 14 0 22 Z" fill="#22C55E" />
            <path d="M0 22 C12 -2 24 -20 34 -32" stroke="#14532D" strokeWidth="2" fill="none" opacity="0.6" />
          </g>
          {/* Measuring cup */}
          <path d="M44 96 L70 96 L66 128 L48 128 Z" fill="#E0F2FE" stroke="#64748B" strokeWidth="1.1" opacity="0.9" />
          <line x1="50" y1="106" x2="64" y2="106" stroke="#1F6F54" strokeWidth="1" opacity="0.6" />
          <line x1="51" y1="116" x2="63" y2="116" stroke="#1F6F54" strokeWidth="1" opacity="0.6" />
        </svg>
      )
    default:
      return null
  }
}

export default function IllustrativeVisual({ imageKey, compact = false, sampleLabel = 'Sample Visual' }) {
  const theme = STUDIO_THEMES[imageKey] || STUDIO_THEMES['illus-locks']

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br ${theme.bg}`}
    >
      {/* Subtle architectural radial sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(255,255,255,0.85),transparent_62%)]"
      />
      <div
        className={`relative z-10 flex h-full w-full items-center justify-center ${
          compact ? 'p-2' : 'p-3'
        }`}
      >
        <ProductArtwork imageKey={imageKey} />
      </div>

      {!compact && (
        <span className="absolute bottom-2 left-2 z-10 rounded-md border border-[#102F68]/10 bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-[#102F68]/80 shadow-sm backdrop-blur-sm">
          {sampleLabel}
        </span>
      )}
    </div>
  )
}
