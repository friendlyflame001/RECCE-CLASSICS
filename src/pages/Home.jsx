import { Fragment, useRef } from 'react'
import { Link } from 'react-router-dom'
import Reveal from '../lib/Reveal.jsx'
import Marquee from '../components/Marquee.jsx'
import ProductCard from '../components/ProductCard.jsx'
import { lookbook, DISCOUNT } from '../data/products.js'
import { useStore } from '../store/StoreContext.jsx'
import { waLink } from '../lib/format.js'
import TM, { Logo } from '../components/TM.jsx'

const MARQUEE = [
  `${DISCOUNT}% off everything`,
  'Dream Bigger',
  'Move Different',
  <>Recce Classics<TM /></>,
  'Drop 001',
]

export default function Home() {
  return (
    <>
      <Hero />
      <Marquee
        items={MARQUEE}
        className="border-y border-ink/10 bg-cream py-4 text-ink md:py-5"
        itemClass="font-display text-2xl uppercase tracking-wide md:text-4xl"
      />
      <Drop />
      <Story />
      <Tagline />
      <LookbookRail />
      <Packaging />
      <CallToAction />
    </>
  )
}

/* ------------------------------------------------------------------ */

function Hero() {
  const wordmark = ['RECCE', 'Classics']
  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden pt-36 pb-16 md:pt-40">
      {/* quiet background light */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(60% 55% at 78% 55%, rgba(176,36,40,.20), transparent 70%), radial-gradient(45% 40% at 10% 100%, rgba(232,226,210,.05), transparent 70%)',
        }}
      />

      <div className="relative z-10 mx-auto grid w-full max-w-[1500px] items-center gap-10 px-5 md:px-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p className="hero-fade eyebrow mb-7 inline-flex items-center gap-3 border border-cream/20 px-4 py-2 text-cream/80" style={{ animationDelay: '.1s' }}>
            <span className="h-1.5 w-1.5 rounded-full bg-rcred" />
            Drop 001 <span className="opacity-40">/</span> {DISCOUNT}% off
          </p>

          <h1 className="text-[clamp(4.2rem,15vw,12.5rem)] uppercase leading-[0.88] text-cream lg:text-[clamp(5rem,10.4vw,11rem)]">
            {wordmark.map((w, i) => (
              <Fragment key={w}>
                <span className="hero-line">
                  <span style={{ animationDelay: `${0.15 + i * 0.12}s` }}>
                    {w}
                    {i === wordmark.length - 1 && <TM display />}
                  </span>
                </span>
                {i < wordmark.length - 1 && ' '}
              </Fragment>
            ))}
          </h1>

          <p className="hero-fade mt-7 font-serifx text-3xl italic text-cream/90 md:text-5xl" style={{ animationDelay: '.55s' }}>
            Dream Bigger. Move Different.
          </p>
          <p className="hero-fade mt-4 max-w-md text-[12px] font-medium uppercase leading-relaxed tracking-[0.28em] text-cream/55" style={{ animationDelay: '.7s' }}>
            Luxury streetwear. Minimal branding. Built to move.
          </p>

          <div className="hero-fade mt-10 flex flex-wrap gap-4" style={{ animationDelay: '.85s' }}>
            <Link to="/shop" className="btn btn-cream">
              Shop Drop 001 <span className="arrow">&rarr;</span>
            </Link>
            <a href={waLink()} target="_blank" rel="noreferrer" className="btn btn-line">
              Chat on WhatsApp
            </a>
          </div>
        </div>

        {/* product composition */}
        <div className="hero-fade relative mx-auto aspect-[1/1] w-full max-w-[640px] lg:col-span-6 lg:max-w-none" style={{ animationDelay: '.3s' }}>
          <div className="float absolute left-[23%] top-[0%] z-20 w-[56%]" style={{ animationDelay: '-2s' }}>
            <img src="/assets/products/ringer-tee-blue-front.webp" alt="Contrast Ringer Tee in blue" className="w-full drop-shadow-[0_40px_50px_rgba(0,0,0,.6)]" />
          </div>
          <div className="float absolute bottom-[0%] left-[2%] z-10 w-[34%]" style={{ animationDelay: '-4s' }}>
            <img src="/assets/products/joggers-cream-front.webp" alt="Balloon Joggers in cream" className="w-full drop-shadow-[0_40px_50px_rgba(0,0,0,.6)]" />
          </div>
          <div className="float absolute bottom-[4%] right-[0%] z-30 w-[38%]" style={{ animationDelay: '-1s' }}>
            <img src="/assets/products/shorts-mocha-tan-front.webp" alt="Wide-Leg Shorts in mocha and tan" className="w-full drop-shadow-[0_40px_50px_rgba(0,0,0,.6)]" />
          </div>

          {/* price sticker */}
          <div className="absolute right-[2%] top-[4%] z-40 flex h-24 w-24 -rotate-6 flex-col items-center justify-center rounded-full bg-rcred text-warmwhite shadow-[0_18px_40px_rgba(0,0,0,.45)] md:h-28 md:w-28">
            <span className="font-display text-4xl leading-none md:text-5xl">{DISCOUNT}%</span>
            <span className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.28em]">off</span>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */

function Drop() {
  const { products } = useStore()
  return (
    <section className="bg-ink px-5 py-20 md:px-10 md:py-32">
      <div className="mx-auto max-w-[1500px]">
        <Reveal className="mb-12 flex flex-wrap items-end justify-between gap-6 md:mb-16">
          <div>
            <p className="eyebrow mb-4 text-rcred">Drop 001</p>
            <h2 className="text-5xl text-cream md:text-8xl">The Drop</h2>
          </div>
          <Link to="/shop" className="ulink pb-2 text-[11px] font-semibold uppercase tracking-[0.3em] text-cream/60 hover:text-cream">
            View all &rarr;
          </Link>
        </Reveal>

        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-8 md:gap-y-14 lg:grid-cols-3">
          {products.map((p, i) => (
            <Reveal key={p.slug} delay={(i % 3) * 0.1}>
              <ProductCard product={p} />
            </Reveal>
          ))}
          <Reveal delay={0.2}>
            <BrandTile />
          </Reveal>
        </div>
      </div>
    </section>
  )
}

export function BrandTile() {
  return (
    <Link
      to="/shop"
      className="group relative flex aspect-[4/5] flex-col items-center justify-center overflow-hidden bg-rcred p-6 text-center text-warmwhite"
    >
      <Logo src="/assets/brand/rcc-logo-white.png" className="w-1/2 max-w-[180px] transition-transform duration-700 group-hover:scale-110" imgClass="w-full" tmClass="text-sm md:text-base" />
      <p className="mt-7 font-display text-3xl uppercase leading-none md:text-5xl">{DISCOUNT}% off<br />every piece</p>
      <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.3em] opacity-80">Shop the drop &rarr;</p>
    </Link>
  )
}

/* ------------------------------------------------------------------ */

function Story() {
  return (
    <section className="overflow-hidden bg-cream px-5 py-24 text-ink md:px-10 md:py-36">
      <div className="mx-auto grid max-w-[1500px] items-center gap-14 md:grid-cols-2 md:gap-24">
        <Reveal>
          <p className="eyebrow mb-5 text-rcred">The Brand</p>
          <h2 className="text-5xl leading-[0.95] md:text-6xl lg:text-7xl">
            Born on campus.
            <br />
            Built for the world.
          </h2>
          <p className="mt-8 max-w-xl text-base leading-relaxed text-ink/70 md:text-lg">
            RECCE Classics<TM /> comes out of a Nigerian student and campus environment with global
            ambition. We keep branding quiet and let cut, fabric and colour do the talking: matte
            fabrics, clean contrast trims and a single RCC mark. Pieces made for people who move
            different.
          </p>
          <div className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-ink/15 pt-6">
            {[['5', 'Pieces'], ['S to XXL', 'Sizes'], ['15%', 'Off right now']].map(([a, b]) => (
              <div key={b}>
                <p className="font-display text-3xl leading-none md:text-4xl">{a}</p>
                <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-ink/50">{b}</p>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal delay={0.15}>
          <div className="relative mx-auto aspect-[1/1] w-full max-w-[600px] bg-ink">
            <img src="/assets/products/shorts-cream-black-front.webp" alt="" className="absolute bottom-[5%] left-[4%] z-10 h-[62%] w-auto drop-shadow-[0_30px_30px_rgba(0,0,0,.6)]" />
            <img src="/assets/products/ringer-tee-blue-front.webp" alt="" className="absolute right-[-5%] top-[7%] z-20 w-[70%] drop-shadow-[0_30px_30px_rgba(0,0,0,.6)]" />
            <span className="absolute -bottom-4 -left-3 z-30 bg-rcred px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.3em] text-warmwhite">
              RCC / Drop 001
            </span>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */

function Tagline() {
  return (
    <section className="relative overflow-hidden bg-ink px-5 py-28 md:py-44">
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <span className="select-none whitespace-nowrap font-display text-[26vw] leading-none text-cream/[0.035]">RCC</span>
      </div>
      <Reveal className="relative mx-auto max-w-5xl text-center">
        <p className="eyebrow mb-8 text-rcred">The Brand Line</p>
        <p className="font-serifx text-[clamp(2.75rem,8.5vw,7.5rem)] italic leading-[1] text-cream">
          Dream Bigger.
          <br />
          Move Different.
        </p>
      </Reveal>
    </section>
  )
}

/* ------------------------------------------------------------------ */

function LookbookRail() {
  const rail = useRef(null)
  const picks = lookbook.slice(0, 11)
  const nudge = (dir) => {
    const el = rail.current
    if (!el) return
    el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.8, 720), behavior: 'smooth' })
  }

  return (
    <section className="bg-offblack py-20 md:py-32">
      <div className="mx-auto max-w-[1500px] px-5 md:px-10">
        <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-6 md:mb-14">
          <div>
            <p className="eyebrow mb-4 text-rcred">Design sheets</p>
            <h2 className="text-5xl text-cream md:text-8xl">Lookbook</h2>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => nudge(-1)} aria-label="Previous" className="grid h-12 w-12 place-items-center border border-cream/25 text-cream transition-colors hover:bg-cream hover:text-ink">&larr;</button>
            <button onClick={() => nudge(1)} aria-label="Next" className="grid h-12 w-12 place-items-center border border-cream/25 text-cream transition-colors hover:bg-cream hover:text-ink">&rarr;</button>
          </div>
        </Reveal>
      </div>

      <div ref={rail} className="rail rail-pad">
        {picks.map((l) => (
          <Link to="/lookbook" key={l.src} className="group block w-[82vw] md:w-[44vw] lg:w-[34vw]">
            <div className="overflow-hidden bg-cream/5">
              <img src={l.src} alt={l.title} loading="lazy" className="aspect-[1800/1145] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
            </div>
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-cream/55">{l.title}</p>
          </Link>
        ))}
        <div className="w-px flex-none" />
      </div>

      <div className="mx-auto mt-12 max-w-[1500px] px-5 md:px-10">
        <Link to="/lookbook" className="btn btn-line">
          Open the lookbook <span className="arrow">&rarr;</span>
        </Link>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */

function Packaging() {
  return (
    <section className="bg-ink px-5 py-20 md:px-10 md:py-32">
      <div className="mx-auto max-w-[1500px]">
        <Reveal className="mb-12 md:mb-16">
          <p className="eyebrow mb-4 text-rcred">The Unboxing</p>
          <h2 className="text-5xl text-cream md:text-8xl">Packaging</h2>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-cream/55 md:text-base">
            Matte black paper bag, frosted garment ziplock, woven neck label, hang tag and size
            tab. The RCC experience starts before the piece.
          </p>
        </Reveal>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-12 md:gap-8">
          {[
            { src: '/assets/packaging/paper-bag.webp', title: 'Matte Paper Bag', cut: true, span: 'md:col-span-3' },
            { src: '/assets/packaging/ziplock.webp', title: 'Frosted Ziplock', cut: true, span: 'md:col-span-3' },
            { src: '/assets/lookbook/labels-set.jpg', title: 'Labels and Tags', cut: false, span: 'col-span-2 md:col-span-6' },
          ].map((it, i) => (
            <Reveal key={it.title} delay={i * 0.1} className={it.span}>
              <figure className="group">
                <div className={`${it.cut ? 'tile aspect-[3/4] md:aspect-auto md:h-[440px]' : 'aspect-[16/10] overflow-hidden md:aspect-auto md:h-[440px]'}`}>
                  {it.cut ? (
                    <img src={it.src} alt={it.title} loading="lazy" className="absolute inset-0 h-full w-full object-contain p-[9%] drop-shadow-[0_22px_22px_rgba(20,19,21,.3)] transition-transform duration-700 group-hover:scale-105" />
                  ) : (
                    <img src={it.src} alt={it.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  )}
                </div>
                <figcaption className="mt-4 font-display text-xl uppercase text-cream md:text-2xl">{it.title}</figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */

function CallToAction() {
  return (
    <section className="bg-rcred px-5 py-20 text-warmwhite md:px-10 md:py-28">
      <Reveal className="mx-auto flex max-w-[1500px] flex-col justify-between gap-10 md:flex-row md:items-end">
        <div>
          <p className="eyebrow mb-5 opacity-75">Drop 001 is live</p>
          <h2 className="text-5xl leading-[0.95] md:text-8xl">
            Pick your piece.
            <br />
            Pay by transfer.
          </h2>
        </div>
        <div className="flex flex-wrap gap-4">
          <Link to="/shop" className="btn bg-warmwhite text-ink hover:bg-ink hover:text-cream">
            Shop the drop
          </Link>
          <a href={waLink()} target="_blank" rel="noreferrer" className="btn border-warmwhite/60 text-warmwhite hover:bg-warmwhite/10">
            Chat on WhatsApp
          </a>
        </div>
      </Reveal>
    </section>
  )
}
