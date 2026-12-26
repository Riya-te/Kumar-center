/**
 * Restrained Indian geometric gold ornamental divider for section rhythm.
 */
export default function OrnamentalDivider({ light = false, align = 'left' }) {
  const justify = align === 'center' ? 'justify-center' : 'justify-start'
  const lineCls = light ? 'bg-white/25' : 'bg-[#102F68]/20'

  return (
    <div aria-hidden="true" className={`flex items-center gap-2 ${justify}`}>
      <span className={`h-px w-8 ${lineCls}`} />
      <span className="h-2 w-2 rotate-45 rounded-[1px] bg-[#FFC400]" />
      <span className="h-1.5 w-1.5 rotate-45 border border-[#FFC400]" />
      <span className={`h-px w-12 ${lineCls}`} />
    </div>
  )
}
