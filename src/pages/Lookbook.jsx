import { useCallback, useEffect, useState } from 'react'
import Reveal from '../lib/Reveal.jsx'
import { lookbook } from '../data/products.js'

export default function Lookbook() {
  const [open, setOpen] = useState(null)

  const step = useCallback(
    (d) => setOpen((i) => (i === null ? i : (i + d + lookbook.length) % lookbook.length)),
    []
  )

  useEffect(() => {
    if (open === null) return
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(null)
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open, step])

  return (
    <div className="px-5 pb-28 pt-36 md:px-10 md:pt-48">
      <div className="mx-auto max-w-[1500px]">
        <div className="mb-14 md:mb-20">
          <p className="eyebrow mb-4 text-rcred">Drop 001</p>
          <h1 className="text-[clamp(4rem,13vw,11rem)] leading-[0.9] text-cream">Lookbook</h1>
          <p className="mt-6 max-w-md text-sm leading-relaxed text-cream/55">
            The full design sheets, front and back, colourways and finishing details.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2 md:gap-8">
          {lookbook.map((l, i) => (
            <Reveal key={l.src} delay={(i % 2) * 0.08}>
              <button onClick={() => setOpen(i)} className="group block w-full text-left" aria-label={`Open ${l.title}`}>
                <div className="overflow-hidden bg-cream/5">
                  <img
                    src={l.src}
                    alt={l.title}
                    loading="lazy"
                    className="aspect-[1800/1145] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-4">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-cream/60 transition-colors group-hover:text-cream">
                    {l.title}
                  </span>
                  <span className="font-display text-lg text-cream/25">{String(i + 1).padStart(2, '0')}</span>
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      {open !== null && (
        <div
          className="fixed inset-0 z-[1000] flex flex-col bg-ink/95 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setOpen(null)}
        >
          <div className="flex items-center justify-between px-5 py-4 md:px-10" onClick={(e) => e.stopPropagation()}>
            <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-cream/70">
              {String(open + 1).padStart(2, '0')} / {lookbook.length}
              <span className="mx-3 opacity-40">/</span>
              {lookbook[open].title}
            </span>
            <button onClick={() => setOpen(null)} className="p-2 text-2xl leading-none text-cream" aria-label="Close">&times;</button>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-8 md:px-20">
            <img
              key={open}
              src={lookbook[open].src}
              alt={lookbook[open].title}
              className="swap-in max-h-full max-w-full object-contain"
              onClick={(e) => e.stopPropagation()}
            />
            <button onClick={(e) => { e.stopPropagation(); step(-1) }} className="absolute left-2 top-1/2 -translate-y-1/2 p-4 text-3xl text-cream/80 hover:text-cream md:left-6" aria-label="Previous">&larr;</button>
            <button onClick={(e) => { e.stopPropagation(); step(1) }} className="absolute right-2 top-1/2 -translate-y-1/2 p-4 text-3xl text-cream/80 hover:text-cream md:right-6" aria-label="Next">&rarr;</button>
          </div>
        </div>
      )}
    </div>
  )
}
