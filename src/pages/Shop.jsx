import Reveal from '../lib/Reveal.jsx'
import ProductCard from '../components/ProductCard.jsx'
import { BrandTile } from './Home.jsx'
import { DISCOUNT } from '../data/products.js'
import { useStore } from '../store/StoreContext.jsx'

export default function Shop() {
  const { products } = useStore()
  return (
    <div className="px-5 pb-24 pt-36 md:px-10 md:pt-48">
      <div className="mx-auto max-w-[1500px]">
        <div className="mb-14 grid items-end gap-8 md:mb-20 md:grid-cols-12">
          <div className="md:col-span-8">
            <p className="eyebrow mb-4 text-rcred">Drop 001</p>
            <h1 className="text-[clamp(4rem,13vw,11rem)] leading-[0.9] text-cream">Shop</h1>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-cream/55 md:col-span-4 md:justify-self-end">
            Every piece is {DISCOUNT}% off. Pick a colour and size, add it to your bag and pay
            by bank transfer.
          </p>
        </div>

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

        <Reveal className="mt-24 grid gap-px border border-cream/10 bg-cream/10 md:grid-cols-3">
          {[
            ['01', 'Choose', 'Pick your piece, colour and size and add it to your bag.'],
            ['02', 'Checkout', 'Enter your delivery details and place the order.'],
            ['03', 'Transfer', 'Pay by bank transfer, send your receipt, and we confirm your order.'],
          ].map(([n, t, d]) => (
            <div key={n} className="bg-ink p-8 md:p-10">
              <p className="font-display text-5xl text-rcred/80">{n}</p>
              <h3 className="mt-6 text-3xl text-cream">{t}</h3>
              <p className="mt-3 text-sm leading-relaxed text-cream/55">{d}</p>
            </div>
          ))}
        </Reveal>
      </div>
    </div>
  )
}
