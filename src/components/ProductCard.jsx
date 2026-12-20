import { Link } from 'react-router-dom'
import Price from './Price.jsx'
import { DISCOUNT } from '../data/products.js'

export default function ProductCard({ product }) {
  const first = product.colors[0]
  const front = first.views[0][1]
  const back = first.views[1]?.[1]
  const wide = product.slug === 'cropped-long-sleeve'

  return (
    <Link to={`/product/${product.slug}`} className="group block">
      <div className={`tile aspect-[4/5] ${product.soldOut ? '[&_img]:opacity-60' : ''}`}>
        {product.soldOut ? (
          <span className="sale-tag !bg-ink !text-cream">Sold out</span>
        ) : (
          <span className="sale-tag">-{DISCOUNT}%</span>
        )}
        <img
          src={front}
          alt={`${product.name}, ${first.name}`}
          loading="lazy"
          className={`cutout ${wide ? 'wide' : ''} ${back ? 'group-hover:opacity-0' : 'group-hover:scale-[1.04]'}`}
        />
        {back && (
          <img
            src={back}
            alt=""
            loading="lazy"
            className="cutout opacity-0 group-hover:opacity-100"
          />
        )}
        <div className="absolute bottom-3.5 left-3.5 z-[2] flex items-center gap-1.5">
          {product.colors.map((c) => (
            <span
              key={c.name}
              title={c.name}
              className="h-3 w-3 rounded-full border border-ink/30"
              style={{ background: c.swatch }}
            />
          ))}
        </div>
        <span className="absolute bottom-3 right-3.5 z-[2] translate-y-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-ink opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          View
        </span>
      </div>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] text-cream/45">{product.type}</p>
          <h3 className="mt-1.5 font-display text-xl md:text-2xl leading-tight text-cream transition-colors group-hover:text-rcred">
            {product.name}
          </h3>
        </div>
        <Price product={product} className="shrink-0 flex-col !items-end !gap-0.5 text-cream text-right" />
      </div>
    </Link>
  )
}
