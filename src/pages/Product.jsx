import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import Reveal from '../lib/Reveal.jsx'
import Price from '../components/Price.jsx'
import ProductCard from '../components/ProductCard.jsx'
import { SIZES, DISCOUNT } from '../data/products.js'
import { naira, waLink } from '../lib/format.js'
import { useStore } from '../store/StoreContext.jsx'

export default function Product() {
  const { slug } = useParams()
  const { products } = useStore()
  const product = products.find((p) => p.slug === slug)
  if (!product) return <Navigate to="/shop" replace />
  return <ProductView key={slug} product={product} />
}

function ProductView({ product }) {
  const { products, add, setBagOpen, settings } = useStore()
  const firstOpen = Math.max(0, product.colors.findIndex((c) => !c.soldOut))
  const [ci, setCi] = useState(firstOpen)
  const [vi, setVi] = useState(0)
  const [size, setSize] = useState(null)
  const [nudge, setNudge] = useState(false)

  const color = product.colors[ci]
  const view = color.views[Math.min(vi, color.views.length - 1)]
  const wide = product.slug === 'cropped-long-sleeve'
  const others = products.filter((p) => p.slug !== product.slug).slice(0, 3)
  const closed = product.soldOut || !settings.storeOpen

  useEffect(() => setVi(0), [ci])
  useEffect(() => {
    if (size && !color.avail[size]) setSize(null)
  }, [color, size])
  useEffect(() => {
    if (!nudge) return
    const t = setTimeout(() => setNudge(false), 1200)
    return () => clearTimeout(t)
  }, [nudge])

  const onAdd = () => {
    if (closed) return
    if (!size) return setNudge(true)
    add(product.slug, color.name, size)
    setBagOpen(true)
  }

  const label = product.soldOut ? 'Sold out' : !settings.storeOpen ? 'Store closed' : size ? 'Add to bag' : 'Select a size'

  return (
    <div className="pt-28 md:pt-40">
      <div className="mx-auto max-w-[1500px] px-5 md:px-10">
        <nav className="mb-6 text-[11px] font-semibold uppercase tracking-[0.25em] text-cream/45">
          <Link to="/shop" className="ulink hover:text-cream">Shop</Link>
          <span className="mx-3">/</span>
          <span className="text-cream/80">{product.name}</span>
        </nav>

        <div className="grid gap-8 pb-16 lg:grid-cols-12 lg:gap-16">
          {/* gallery */}
          <div className="lg:col-span-7">
            <div className="tile aspect-[4/5] md:aspect-[5/5] lg:sticky lg:top-28">
              {product.soldOut || color.soldOut ? (
                <span className="sale-tag !bg-ink !text-cream">Sold out</span>
              ) : (
                <span className="sale-tag">-{DISCOUNT}%</span>
              )}
              <img
                key={view[1]}
                src={view[1]}
                alt={`${product.name}, ${color.name}, ${view[0].toLowerCase()}`}
                className={`cutout swap-in ${wide ? 'wide' : ''}`}
                style={{ padding: wide ? '6%' : '9%' }}
              />
              {color.views.length > 1 && (
                <div className="absolute bottom-4 left-1/2 z-[2] flex -translate-x-1/2 gap-2 bg-ink/90 p-1.5 backdrop-blur">
                  {color.views.map(([name], i) => (
                    <button
                      key={name}
                      onClick={() => setVi(i)}
                      className={`px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.25em] transition-colors ${
                        vi === i ? 'bg-cream text-ink' : 'text-cream/70 hover:text-cream'
                      }`}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* info */}
          <div className="lg:col-span-5 lg:pt-4">
            <p className="eyebrow text-cream/45">{product.type} <span className="mx-2 opacity-50">/</span> Drop 001</p>
            <h1 className="mt-3 text-5xl leading-[0.95] text-cream md:text-7xl">{product.name}</h1>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Price product={product} size="lg" className="text-cream" />
              <span className="bg-rcred px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-warmwhite">
                {DISCOUNT}% off
              </span>
            </div>

            <p className="mt-7 max-w-lg text-[15px] leading-relaxed text-cream/65">{product.description}</p>

            {/* colour */}
            <div className="mt-10">
              <div className="mb-4 flex items-baseline justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-cream/45">Colour</span>
                <span className="text-sm text-cream">
                  {color.name}
                  {color.soldOut && <span className="ml-2 text-cream/45">(sold out)</span>}
                </span>
              </div>
              <div className="flex flex-wrap gap-3">
                {product.colors.map((c, i) => (
                  <button
                    key={c.name}
                    onClick={() => setCi(i)}
                    aria-label={c.soldOut ? `${c.name}, sold out` : c.name}
                    aria-pressed={ci === i}
                    className={`relative h-11 w-11 rounded-full p-[3px] transition-all ${
                      ci === i ? 'ring-2 ring-cream ring-offset-2 ring-offset-ink' : 'ring-1 ring-cream/25 hover:ring-cream/60'
                    } ${c.soldOut ? 'opacity-45' : ''}`}
                  >
                    <span className="relative block h-full w-full overflow-hidden rounded-full border border-cream/20" style={{ background: c.swatch }}>
                      {c.trim && <span className="block h-full w-1/2 translate-x-full" style={{ background: c.trim }} />}
                      {c.soldOut && <span className="absolute left-1/2 top-[-10%] h-[120%] w-px rotate-45 bg-cream" />}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* size */}
            <div className="mt-9">
              <div className="mb-4 flex items-baseline justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-cream/45">Size</span>
                <span className={`text-sm transition-colors ${nudge ? 'text-rcred' : 'text-cream/50'}`}>
                  {size ? `Selected: ${size}` : 'Select a size'}
                </span>
              </div>
              <div className={`grid grid-cols-5 gap-2 ${nudge ? 'animate-[shake_.4s]' : ''}`}>
                {SIZES.map((s) => {
                  const ok = color.avail[s]
                  return (
                    <button
                      key={s}
                      disabled={!ok}
                      onClick={() => setSize(s)}
                      aria-pressed={size === s}
                      title={ok ? s : `${s}, sold out`}
                      className={`border py-3.5 text-sm font-semibold transition-colors ${
                        !ok
                          ? 'cursor-not-allowed border-cream/10 text-cream/25 line-through'
                          : size === s
                            ? 'border-cream bg-cream text-ink'
                            : nudge
                              ? 'border-rcred text-cream'
                              : 'border-cream/25 text-cream/80 hover:border-cream'
                      }`}
                    >
                      {s}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* buy */}
            <div className="mt-9 hidden lg:block">
              <button onClick={onAdd} disabled={closed} className="btn btn-red w-full !py-5 disabled:cursor-not-allowed disabled:opacity-40">
                {label}
                {!closed && size && <span className="arrow">&rarr;</span>}
              </button>
              <p className="mt-4 text-[12px] leading-relaxed text-cream/45">
                Pay by bank transfer at checkout. Questions?{' '}
                <a href={waLink(`Hi RECCE CLASSICS, I have a question about the ${product.name}.`, settings.whatsappNumber)} target="_blank" rel="noreferrer" className="ulink text-cream/80">
                  Ask on WhatsApp
                </a>
              </p>
            </div>

            {/* details */}
            <div className="mt-12 border-t border-cream/12 pt-8">
              <h2 className="mb-5 font-body text-[11px] font-semibold uppercase tracking-[0.3em] text-cream/45">Details</h2>
              <ul className="space-y-3">
                {[...product.details, 'Sizes S to XXL'].map((d) => (
                  <li key={d} className="flex gap-4 text-[15px] text-cream/80">
                    <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rotate-45 bg-rcred" />
                    {d}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* more */}
      <section className="border-t border-cream/10 bg-offblack px-5 py-20 md:px-10 md:py-28">
        <div className="mx-auto max-w-[1500px]">
          <Reveal className="mb-12 flex items-end justify-between gap-6">
            <h2 className="text-4xl text-cream md:text-6xl">More from the drop</h2>
            <Link to="/shop" className="ulink hidden pb-1 text-[11px] font-semibold uppercase tracking-[0.3em] text-cream/60 hover:text-cream sm:block">
              View all &rarr;
            </Link>
          </Reveal>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-8 lg:grid-cols-3">
            {others.map((p, i) => (
              <Reveal key={p.slug} delay={i * 0.1} className={i === 2 ? 'hidden lg:block' : ''}>
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* mobile sticky buy bar */}
      <div className="fixed inset-x-0 bottom-0 z-[800] border-t border-cream/15 bg-ink/95 p-3 backdrop-blur lg:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0 shrink-0 leading-tight">
            <p className="text-base font-semibold text-cream">{naira(product.price)}</p>
            <p className="text-[11px] text-cream/40 line-through">{naira(product.was)}</p>
          </div>
          <button onClick={onAdd} disabled={closed} className="btn btn-red flex-1 !px-4 disabled:opacity-40">
            {label}
          </button>
        </div>
      </div>
      <div className="h-20 lg:hidden" />
    </div>
  )
}
