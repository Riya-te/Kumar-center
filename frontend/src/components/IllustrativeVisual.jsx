import {
  Droplets,
  Flame,
  Lightbulb,
  Lock,
  Paintbrush,
  ShowerHead,
  Sprout,
  Wheat,
  Wrench,
} from 'lucide-react'

const VISUAL_META = {
  'illus-lighting': {
    Icon: Lightbulb,
    label: 'Lighting & LED',
    hindi: 'एलईडी लाइटिंग',
    bg: 'from-[#102F68] via-[#1A428A] to-[#0B214B]',
  },
  'illus-locks': {
    Icon: Lock,
    label: 'Locks & Security',
    hindi: 'ताले व सुरक्षा',
    bg: 'from-[#172033] via-[#102F68] to-[#0B214B]',
  },
  'illus-bathroom': {
    Icon: ShowerHead,
    label: 'Bathroom Fittings',
    hindi: 'बाथरूम फिटिंग',
    bg: 'from-[#0E3978] via-[#102F68] to-[#172033]',
  },
  'illus-taps': {
    Icon: Droplets,
    label: 'Taps & Valves',
    hindi: 'नल और वाल्व',
    bg: 'from-[#102F68] via-[#1D4E96] to-[#0B214B]',
  },
  'illus-brushes': {
    Icon: Paintbrush,
    label: 'Brushes & Rollers',
    hindi: 'ब्रश व रोलर',
    bg: 'from-[#172033] via-[#1A428A] to-[#102F68]',
  },
  'illus-welding': {
    Icon: Flame,
    label: 'Welding Supplies',
    hindi: 'वेल्डिंग सामग्री',
    bg: 'from-[#0B214B] via-[#172033] to-[#102F68]',
  },
  'illus-seeds': {
    Icon: Sprout,
    label: 'Seeds & Agri Products',
    hindi: 'बीज और कृषि उत्पाद',
    bg: 'from-[#102F68] via-[#15406B] to-[#0B214B]',
  },
  'illus-pesticides': {
    Icon: Wheat,
    label: 'Crop Care & Pesticides',
    hindi: 'कीटनाशक और कृषि सामग्री',
    bg: 'from-[#172033] via-[#102F68] to-[#0E3978]',
  },
}

/**
 * Clean, honest illustrative graphic ONLY for categories without an uploaded photo yet.
 * Clearly labeled "Illustrative Visual" so it is never confused with real inventory photography.
 */
export default function IllustrativeVisual({ imageKey, compact = false }) {
  const meta = VISUAL_META[imageKey] || {
    Icon: Wrench,
    label: 'Hardware Category',
    hindi: 'हार्डवेयर',
    bg: 'from-[#102F68] to-[#0B214B]',
  }
  const Icon = meta.Icon

  return (
    <div
      className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br ${meta.bg} p-4 text-center text-white`}
    >
      <div
        aria-hidden="true"
        className="architectural-grid pointer-events-none absolute inset-0 opacity-60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[#FFC400]/15 blur-xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-8 -left-8 h-24 w-24 rounded-full bg-white/10 blur-xl"
      />

      <span
        className={`relative z-10 flex items-center justify-center rounded-2xl border border-[#FFC400]/35 bg-white/10 text-[#FFC400] shadow-inner backdrop-blur-sm ${
          compact ? 'h-11 w-11' : 'h-14 w-14 sm:h-16 sm:w-16'
        }`}
      >
        <Icon className={compact ? 'h-5 w-5' : 'h-7 w-7 sm:h-8 sm:w-8'} />
      </span>

      {!compact && (
        <div className="relative z-10 mt-3">
          <p className="font-display text-xs font-bold tracking-wide text-white/95 sm:text-sm">
            {meta.label}
          </p>
          <p className="font-hindi mt-0.5 text-[11px] text-[#FFC400]/90">
            {meta.hindi}
          </p>
        </div>
      )}

      <span className="absolute bottom-2 right-2 z-10 rounded-md border border-white/20 bg-[#0B214B]/75 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#DCE4F0]">
        Illustrative Visual
      </span>
    </div>
  )
}
