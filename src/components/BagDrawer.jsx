import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store/StoreContext.jsx'
import { naira } from '../lib/format.js'

export default function BagDrawer() {
  const { bagOpen, setBagOpen, lines, subtotal, setQty, count } = useStore()

  useEffect(() => {
    if (!bagOpen) return
    const onKey = (e) => e.key === 'Escape' && setBagOpen(false)
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [bagOpen, setBagOpen])

  return (
    <div className={`fixed inset-0 z-[1100] ${bagOpen ? '' : 'pointer-events-none'}`} aria-hidden={!bagOpen}>
      <div
        onClick={() => setBagOpen(false)}
        className={`absolute inset-0 bg-black/60 backdrop-blur-[2px] transition-opacity duration-500 ${bagOpen ? 'opacity-100' : 'opacity-0'}`}
      />
      <aside
        role="dialog"
        aria-label="Your bag"
        className={`absolute right-0 top-0 flex h-full w-full max-w-[440px] flex-col border-l border-cream/10 bg-ink transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${
          bagOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-cream/10 px-6 py-5">
          <h2 className="text-3xl text-cream">Your bag <span className="text-cream/35">({count})</span></h2>
          <button onClick={() => setBagOpen(false)} aria-label="Close bag" className="p-2 text-2xl leading-none text-cream">&times;</button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6 text-center">
            <p className="font-serifx text-3xl italic text-cream/70">Nothing here yet.</p>
            <Link to="/shop" onClick={() => setBagOpen(false)} className="btn btn-cream">Shop Drop 001</Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-cream/10 overflow-y-auto px-6">
              {lines.map((l) => (
                <li key={`${l.slug}${l.color.name}${l.size}`} className="flex gap-4 py-5">
                  <div className="tile h-28 w-24 shrink-0">
                    <img src={l.image} alt="" className="cutout" style={{ padding: '8%' }} />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <Link to={`/product/${l.slug}`} onClick={() => setBagOpen(false)} className="font-display text-xl uppercase leading-tight text-cream">
                        {l.product.name}
                      </Link>
                      <span className="text-sm font-semibold text-cream">{naira(l.product.price * l.qty)}</span>
                    </div>
                    <p className="mt-1 text-[12px] text-cream/50">{l.color.name} / {l.size}</p>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex items-center border border-cream/20">
                        <button onClick={() => setQty(l, l.qty - 1)} className="h-9 w-9 text-lg text-cream/80 hover:text-cream" aria-label="Decrease">&minus;</button>
                        <span className="w-8 text-center text-sm font-semibold text-cream">{l.qty}</span>
                        <button onClick={() => setQty(l, l.qty + 1)} className="h-9 w-9 text-lg text-cream/80 hover:text-cream" aria-label="Increase">+</button>
                      </div>
                      <button onClick={() => setQty(l, 0)} className="text-[11px] uppercase tracking-[0.2em] text-cream/45 hover:text-cream">Remove</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-cream/10 px-6 py-6">
              <div className="flex items-baseline justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-cream/50">Subtotal</span>
                <span className="text-2xl font-semibold text-cream">{naira(subtotal)}</span>
              </div>
              <p className="mt-2 text-[12px] text-cream/40">You pay by bank transfer on the next step.</p>
              <Link to="/checkout" onClick={() => setBagOpen(false)} className="btn btn-red mt-5 w-full !py-5">
                Checkout <span className="arrow">&rarr;</span>
              </Link>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}
