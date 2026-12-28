import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'

/**
 * Compact deep-navy header band used across dedicated inner pages so every
 * route stays visually unified with the Kumar Center homepage hero.
 */
export default function PageBanner({
  badge,
  title,
  subtitle,
  crumbs = [],
  lang = 'en',
}) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#0B214B] via-[#102F68] to-[#081736] pb-12 pt-28 text-white sm:pb-14 sm:pt-32">
      <div
        aria-hidden="true"
        className="architectural-grid pointer-events-none absolute inset-0 opacity-50"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#FFC400]/12 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-[#DCE4F0]">
          <Link to="/" className="font-semibold hover:text-[#FFC400]">
            {lang === 'hi' ? 'होम' : 'Home'}
          </Link>
          {crumbs.map((c, idx) => (
            <span key={c.label} className="inline-flex items-center gap-1.5">
              <ChevronRight className="h-3.5 w-3.5 text-[#FFC400]/75" />
              {c.to && idx < crumbs.length - 1 ? (
                <Link to={c.to} className="font-semibold hover:text-[#FFC400]">
                  {c.label}
                </Link>
              ) : (
                <span className="font-bold text-[#FFC400]">{c.label}</span>
              )}
            </span>
          ))}
        </nav>

        {badge && (
          <p className="inline-flex items-center gap-1.5 rounded-full border border-[#FFC400]/40 bg-[#FFC400]/15 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#FFC400]">
            {badge}
          </p>
        )}
        <h1
          className={`font-display mt-3 text-3xl font-extrabold leading-tight tracking-[-0.025em] text-white sm:text-4xl lg:text-[2.75rem] ${
            lang === 'hi' ? 'font-hindi tracking-normal' : ''
          }`}
        >
          {title}
        </h1>
        {subtitle && (
          <p
            className={`mt-2.5 max-w-2xl text-sm leading-relaxed text-[#DCE4F0] sm:text-base ${
              lang === 'hi' ? 'font-hindi' : ''
            }`}
          >
            {subtitle}
          </p>
        )}
      </div>

      {/* Crisp bottom transition accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-[#102F68] via-[#FFC400] to-[#102F68]"
      />
    </section>
  )
}
