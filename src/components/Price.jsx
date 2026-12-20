import { naira } from '../lib/format.js'

/* Selling price, with the slashed-from price struck through. */
export default function Price({ product, size = 'md', className = '' }) {
  const big = size === 'lg'
  return (
    <span className={`inline-flex items-baseline flex-wrap gap-x-3 gap-y-1 ${className}`}>
      <span className={`font-semibold tracking-tight ${big ? 'text-3xl md:text-4xl' : 'text-[15px]'}`}>
        {naira(product.price)}
      </span>
      <span
        className={`line-through decoration-1 opacity-45 ${big ? 'text-lg md:text-xl' : 'text-[13px]'}`}
        aria-label={`was ${naira(product.was)}`}
      >
        {naira(product.was)}
      </span>
    </span>
  )
}
