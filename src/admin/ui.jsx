import { useEffect } from 'react'

export const inputCls =
  'w-full border border-cream/20 bg-ink px-3.5 py-2.5 text-sm text-cream placeholder:text-cream/30 outline-none transition-colors focus:border-cream disabled:opacity-50'

export const STATUS = {
  awaiting: { label: 'Awaiting payment', cls: 'bg-[#d9a441]/15 text-[#e6b858] border-[#d9a441]/40' },
  paid: { label: 'Paid', cls: 'bg-[#4caf7a]/15 text-[#6fcf99] border-[#4caf7a]/40' },
  delivered: { label: 'Delivered', cls: 'bg-cream/10 text-cream border-cream/30' },
  cancelled: { label: 'Cancelled', cls: 'bg-rcred/10 text-[#e0686c] border-rcred/40' },
}

export const Badge = ({ status }) => (
  <span className={`inline-block border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.15em] ${STATUS[status]?.cls}`}>
    {STATUS[status]?.label || status}
  </span>
)

export const Field = ({ label, hint, children, className = '' }) => (
  <label className={`block ${className}`}>
    <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.25em] text-cream/50">{label}</span>
    {children}
    {hint && <span className="mt-1.5 block text-[11px] text-cream/35">{hint}</span>}
  </label>
)

export const Toggle = ({ checked, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className="flex items-center gap-3 text-left"
  >
    <span className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? 'bg-[#4caf7a]' : 'bg-cream/20'}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-warmwhite transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
    </span>
    <span className="text-sm text-cream/85">{label}</span>
  </button>
)

export function Modal({ title, onClose, children, wide }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])
  return (
    <div className="fixed inset-0 z-[1000] flex items-start justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm md:p-10" onMouseDown={onClose}>
      <div
        onMouseDown={(e) => e.stopPropagation()}
        className={`w-full ${wide ? 'max-w-4xl' : 'max-w-2xl'} border border-cream/15 bg-offblack`}
      >
        <div className="flex items-center justify-between border-b border-cream/10 px-6 py-4">
          <h2 className="font-display text-2xl uppercase text-cream">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="p-1 text-2xl leading-none text-cream/70 hover:text-cream">&times;</button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}

export const Btn = ({ kind = 'line', className = '', ...p }) => (
  <button
    {...p}
    className={`px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors disabled:opacity-40 ${
      kind === 'red'
        ? 'bg-rcred text-warmwhite hover:bg-[#c42a2f]'
        : kind === 'cream'
          ? 'bg-cream text-ink hover:bg-warmwhite'
          : 'border border-cream/25 text-cream hover:bg-cream hover:text-ink'
    } ${className}`}
  />
)

export const Stat = ({ label, value, sub }) => (
  <div className="border border-cream/10 bg-offblack p-5">
    <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-cream/45">{label}</p>
    <p className="mt-3 font-display text-4xl leading-none text-cream">{value}</p>
    {sub && <p className="mt-2 text-xs text-cream/45">{sub}</p>}
  </div>
)

