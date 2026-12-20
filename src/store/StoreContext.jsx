import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { products as catalogue, SIZES, CONTACT } from '../data/products.js'

const Ctx = createContext(null)
export const useStore = () => useContext(Ctx)

const DEFAULT_SETTINGS = {
  storeOpen: true,
  announcement: 'Drop 001 is live / 15% off every piece',
  whatsappNumber: CONTACT.whatsappNumber,
  deliveryFee: 0,
  deliveryNote: '',
}

/* Static catalogue (images, swatches) + live price / availability from /api/store.
   Only availability (true/false) reaches the browser, never stock counts. */
function merge(live) {
  return catalogue
    .map((base) => {
      const l = live?.find((p) => p.slug === base.slug)
      const colors = base.colors.map((c) => {
        const avail = Object.fromEntries(SIZES.map((s) => [s, l ? Boolean(l.avail?.[c.name]?.[s]) : true]))
        return { ...c, avail, soldOut: !Object.values(avail).some(Boolean) }
      })
      return {
        ...base,
        name: l?.name || base.name,
        description: l?.description || base.description,
        price: l?.price ?? base.price,
        was: l?.was ?? base.was,
        hidden: Boolean(l?.hidden),
        colors,
        soldOut: colors.every((c) => c.soldOut),
      }
    })
    .filter((p) => !p.hidden)
}

const BAG_KEY = 'rcc_bag_v1'
const readBag = () => {
  try {
    const b = JSON.parse(localStorage.getItem(BAG_KEY) || '[]')
    return Array.isArray(b) ? b : []
  } catch {
    return []
  }
}

export function StoreProvider({ children }) {
  const [live, setLive] = useState(null)
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const [bag, setBag] = useState(readBag)
  const [bagOpen, setBagOpen] = useState(false)

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/store')
      if (!res.ok) return
      const data = await res.json()
      setLive(data.products)
      setSettings({ ...DEFAULT_SETTINGS, ...data.settings })
    } catch {
      /* API unreachable: fall back to the bundled catalogue */
    }
  }, [])

  useEffect(() => {
    refresh()
    window.addEventListener('focus', refresh)
    return () => window.removeEventListener('focus', refresh)
  }, [refresh])

  useEffect(() => {
    localStorage.setItem(BAG_KEY, JSON.stringify(bag))
  }, [bag])

  const products = useMemo(() => merge(live), [live])

  /* bag lines joined with product data, stale lines dropped */
  const lines = useMemo(
    () =>
      bag
        .map((b) => {
          const product = products.find((p) => p.slug === b.slug)
          const color = product?.colors.find((c) => c.name === b.color)
          if (!product || !color || !SIZES.includes(b.size)) return null
          return { ...b, product, color, image: color.views[0][1] }
        })
        .filter(Boolean),
    [bag, products]
  )

  const key = (l) => `${l.slug}|${l.color}|${l.size}`
  const add = (slug, color, size, qty = 1) =>
    setBag((b) => {
      const i = b.findIndex((x) => key(x) === `${slug}|${color}|${size}`)
      if (i >= 0) return b.map((x, j) => (j === i ? { ...x, qty: Math.min(10, x.qty + qty) } : x))
      return [...b, { slug, color, size, qty }]
    })
  const setQty = (line, qty) =>
    setBag((b) =>
      qty <= 0
        ? b.filter((x) => key(x) !== key(line))
        : b.map((x) => (key(x) === key(line) ? { ...x, qty: Math.min(10, qty) } : x))
    )
  const clear = () => setBag([])

  const count = lines.reduce((n, l) => n + l.qty, 0)
  const subtotal = lines.reduce((n, l) => n + l.qty * l.product.price, 0)

  return (
    <Ctx.Provider
      value={{ products, settings, lines, count, subtotal, add, setQty, clear, bagOpen, setBagOpen, refresh }}
    >
      {children}
    </Ctx.Provider>
  )
}
