import crypto from 'node:crypto'
import { store, isDurable } from './store.js'
import { SEED_STOCK, DEFAULT_SETTINGS } from './seed.js'
import { products as catalogue, SIZES } from '../src/data/products.js'

const DB_KEY = 'recce:db'
const ORDERS = 'recce:orders'
const STATUSES = ['awaiting', 'paid', 'delivered', 'cancelled']

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

function send(res, status, body) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(body))
}

async function readJson(req) {
  if (req.body && typeof req.body === 'object') return req.body
  if (typeof req.body === 'string' && req.body) return JSON.parse(req.body)
  const chunks = []
  let size = 0
  for await (const c of req) {
    size += c.length
    if (size > 200_000) throw new HttpError(413, 'Request too large')
    chunks.push(c)
  }
  const s = Buffer.concat(chunks).toString()
  try {
    return s ? JSON.parse(s) : {}
  } catch {
    throw new HttpError(400, 'Invalid JSON')
  }
}

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const int = (v, min = 0, max = 10_000_000) => {
  const n = Math.round(Number(v))
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min
}

/* ------------------------------------------------------------------ */
/* database                                                            */
/* ------------------------------------------------------------------ */

async function loadDb() {
  let db = await store.get(DB_KEY)
  if (!db) {
    db = { products: {}, settings: DEFAULT_SETTINGS }
    for (const slug of Object.keys(SEED_STOCK)) db.products[slug] = { stock: SEED_STOCK[slug] }
    await store.set(DB_KEY, db)
  }
  db.settings = { ...DEFAULT_SETTINGS, ...db.settings, bank: { ...DEFAULT_SETTINGS.bank, ...db.settings?.bank } }
  db.products ||= {}
  return db
}

/* catalogue + admin overrides + stock */
function mergeProduct(base, over = {}) {
  const stock = {}
  for (const c of base.colors) {
    stock[c.name] = {}
    for (const s of SIZES) stock[c.name][s] = int(over.stock?.[c.name]?.[s], 0, 9999)
  }
  return {
    slug: base.slug,
    name: over.name || base.name,
    description: over.description || base.description,
    price: over.price ?? base.price,
    was: over.was ?? base.was,
    hidden: Boolean(over.hidden),
    stock,
  }
}

const allProducts = (db) => catalogue.map((b) => mergeProduct(b, db.products[b.slug]))

/* ------------------------------------------------------------------ */
/* auth                                                                */
/* ------------------------------------------------------------------ */

const adminPassword = () =>
  process.env.ADMIN_PASSWORD || (process.env.NODE_ENV !== 'production' ? 'admin' : null)
const secret = () => process.env.ADMIN_SECRET || adminPassword() || 'unset'
const b64 = (s) => Buffer.from(s).toString('base64url')
const hmac = (s) => crypto.createHmac('sha256', secret()).update(s).digest('base64url')

function makeToken() {
  const body = b64(JSON.stringify({ exp: Date.now() + 1000 * 60 * 60 * 12 }))
  return `${body}.${hmac(body)}`
}

function checkToken(req) {
  const h = req.headers.authorization || ''
  const token = h.startsWith('Bearer ') ? h.slice(7) : ''
  const [body, sig] = token.split('.')
  if (!body || !sig) return false
  const expect = hmac(body)
  if (sig.length !== expect.length) return false
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expect))) return false
  try {
    return JSON.parse(Buffer.from(body, 'base64url').toString()).exp > Date.now()
  } catch {
    return false
  }
}

function requireAdmin(req) {
  if (!adminPassword()) throw new HttpError(503, 'ADMIN_PASSWORD is not set on the server')
  if (!checkToken(req)) throw new HttpError(401, 'Not signed in')
}

const safeEqual = (a, b) => {
  const ha = crypto.createHash('sha256').update(a).digest()
  const hb = crypto.createHash('sha256').update(b).digest()
  return crypto.timingSafeEqual(ha, hb)
}

/* ------------------------------------------------------------------ */
/* orders + stock                                                      */
/* ------------------------------------------------------------------ */

const makeRef = () => {
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
  let out = ''
  for (const b of crypto.randomBytes(6)) out += alphabet[b % alphabet.length]
  return 'RCC-' + out
}

function adjustStock(db, items, dir) {
  for (const it of items) {
    const row = (db.products[it.slug] ||= {})
    row.stock ||= {}
    row.stock[it.color] ||= {}
    const cur = int(row.stock[it.color][it.size], 0, 9999)
    row.stock[it.color][it.size] = Math.max(0, cur + dir * it.qty)
  }
}

const canFulfil = (db, items) => {
  const merged = Object.fromEntries(allProducts(db).map((p) => [p.slug, p]))
  return items.every((it) => (merged[it.slug]?.stock[it.color]?.[it.size] ?? 0) >= it.qty)
}

function publicSettings(db) {
  const s = db.settings
  return {
    storeOpen: s.storeOpen,
    announcement: s.announcementOn ? s.announcement : '',
    whatsappNumber: s.whatsappNumber,
    deliveryFee: s.deliveryFee,
    deliveryNote: s.deliveryNote,
  }
}

const publicOrder = (o, db) => ({
  ref: o.ref,
  status: o.status,
  createdAt: o.createdAt,
  items: o.items,
  subtotal: o.subtotal,
  deliveryFee: o.deliveryFee,
  total: o.total,
  bank: db.settings.bank,
  whatsappNumber: db.settings.whatsappNumber,
})

async function createOrder(req) {
  const body = await readJson(req)
  const db = await loadDb()
  if (!db.settings.storeOpen) throw new HttpError(403, 'The store is not taking orders right now.')

  const c = body.customer || {}
  const customer = {
    name: str(c.name, 80),
    phone: str(c.phone, 24),
    email: str(c.email, 120),
    address: str(c.address, 240),
    city: str(c.city, 80),
    state: str(c.state, 60),
    note: str(c.note, 400),
  }
  if (customer.name.length < 2) throw new HttpError(400, 'Please enter your full name.')
  if (customer.phone.replace(/\D/g, '').length < 7) throw new HttpError(400, 'Please enter a valid phone number.')
  if (customer.address.length < 5) throw new HttpError(400, 'Please enter your delivery address.')
  if (!customer.city) throw new HttpError(400, 'Please enter your city.')
  if (!customer.state) throw new HttpError(400, 'Please enter your state.')
  if (customer.email && !/^\S+@\S+\.\S+$/.test(customer.email)) throw new HttpError(400, 'That email address does not look right.')

  const raw = Array.isArray(body.items) ? body.items.slice(0, 20) : []
  if (!raw.length) throw new HttpError(400, 'Your bag is empty.')

  const merged = Object.fromEntries(allProducts(db).map((p) => [p.slug, p]))
  const lines = new Map()
  for (const r of raw) {
    const base = catalogue.find((p) => p.slug === r.slug)
    const p = merged[r.slug]
    if (!base || !p || p.hidden) throw new HttpError(400, 'One of the items is no longer available.')
    const color = base.colors.find((x) => x.name === r.color)
    if (!color) throw new HttpError(400, `Unknown colour for ${p.name}.`)
    if (!SIZES.includes(r.size)) throw new HttpError(400, `Unknown size for ${p.name}.`)
    const qty = int(r.qty, 1, 10)
    const key = `${p.slug}|${color.name}|${r.size}`
    const prev = lines.get(key)
    lines.set(key, {
      slug: p.slug,
      name: p.name,
      color: color.name,
      size: r.size,
      price: p.price,
      qty: Math.min(10, (prev?.qty || 0) + qty),
    })
  }
  const items = [...lines.values()]

  for (const it of items) {
    if ((merged[it.slug].stock[it.color][it.size] ?? 0) < it.qty) {
      throw new HttpError(409, `Sorry, ${it.name} (${it.color}, ${it.size}) is no longer available in that quantity.`)
    }
  }

  const subtotal = items.reduce((n, it) => n + it.price * it.qty, 0)
  const deliveryFee = int(db.settings.deliveryFee)
  const order = {
    ref: makeRef(),
    status: 'awaiting',
    createdAt: new Date().toISOString(),
    customer,
    items,
    subtotal,
    deliveryFee,
    total: subtotal + deliveryFee,
    stockHeld: true,
  }

  adjustStock(db, items, -1) // reserve until paid or cancelled
  await store.set(DB_KEY, db)
  await store.hset(ORDERS, order.ref, order)
  return { order: publicOrder(order, db) }
}

async function setOrderStatus(ref, status) {
  if (!STATUSES.includes(status)) throw new HttpError(400, 'Unknown status')
  const order = await store.hget(ORDERS, ref)
  if (!order) throw new HttpError(404, 'Order not found')
  const db = await loadDb()

  if (status === 'cancelled' && order.stockHeld) {
    adjustStock(db, order.items, +1)
    order.stockHeld = false
  } else if (status !== 'cancelled' && !order.stockHeld) {
    if (!canFulfil(db, order.items)) throw new HttpError(409, 'Not enough stock to re-open this order.')
    adjustStock(db, order.items, -1)
    order.stockHeld = true
  }
  order.status = status
  order.updatedAt = new Date().toISOString()
  await store.set(DB_KEY, db)
  await store.hset(ORDERS, ref, order)
  return order
}

/* ------------------------------------------------------------------ */
/* routes                                                              */
/* ------------------------------------------------------------------ */

async function route(req) {
  const url = new URL(req.url, 'http://x')
  const parts = url.pathname.replace(/^\/api\/?/, '').split('/').filter(Boolean)
  const method = req.method
  const [a, b, c] = parts

  /* ---- public ---- */
  if (a === 'store' && method === 'GET') {
    const db = await loadDb()
    return {
      settings: publicSettings(db),
      products: allProducts(db).map((p) => ({
        slug: p.slug,
        name: p.name,
        description: p.description,
        price: p.price,
        was: p.was,
        hidden: p.hidden,
        // availability only, never counts
        avail: Object.fromEntries(
          Object.entries(p.stock).map(([col, sizes]) => [
            col,
            Object.fromEntries(Object.entries(sizes).map(([s, n]) => [s, n > 0])),
          ])
        ),
      })),
    }
  }

  if (a === 'orders' && !b && method === 'POST') return createOrder(req)

  if (a === 'orders' && b && method === 'GET') {
    const order = await store.hget(ORDERS, b.toUpperCase())
    if (!order) throw new HttpError(404, 'Order not found')
    return { order: publicOrder(order, await loadDb()) }
  }

  /* ---- admin ---- */
  if (a === 'admin') {
    if (b === 'login' && method === 'POST') {
      const pw = adminPassword()
      if (!pw) throw new HttpError(503, 'ADMIN_PASSWORD is not set on the server')
      const { password } = await readJson(req)
      if (typeof password !== 'string' || !safeEqual(password, pw)) {
        await new Promise((r) => setTimeout(r, 600))
        throw new HttpError(401, 'Wrong password')
      }
      return { token: makeToken() }
    }

    requireAdmin(req)

    if (b === 'overview' && method === 'GET') {
      const db = await loadDb()
      const orders = Object.values(await store.hgetall(ORDERS)).sort((x, y) => (x.createdAt < y.createdAt ? 1 : -1))
      return { durable: isDurable(), settings: db.settings, products: allProducts(db), orders, sizes: SIZES }
    }

    if (b === 'products' && c && method === 'PUT') {
      const base = catalogue.find((p) => p.slug === c)
      if (!base) throw new HttpError(404, 'Product not found')
      const body = await readJson(req)
      const db = await loadDb()
      const row = (db.products[c] ||= {})
      const name = str(body.name, 80)
      const description = str(body.description, 800)
      row.name = name && name !== base.name ? name : undefined
      row.description = description && description !== base.description ? description : undefined
      row.price = int(body.price, 0, 100_000_000)
      row.was = int(body.was, 0, 100_000_000)
      row.hidden = Boolean(body.hidden)
      row.stock = {}
      for (const col of base.colors) {
        row.stock[col.name] = {}
        for (const s of SIZES) row.stock[col.name][s] = int(body.stock?.[col.name]?.[s], 0, 9999)
      }
      await store.set(DB_KEY, db)
      return { product: mergeProduct(base, row) }
    }

    if (b === 'settings' && method === 'PUT') {
      const body = await readJson(req)
      const db = await loadDb()
      const bank = body.bank || {}
      db.settings = {
        storeOpen: Boolean(body.storeOpen),
        announcementOn: Boolean(body.announcementOn),
        announcement: str(body.announcement, 140),
        whatsappNumber: str(body.whatsappNumber, 20).replace(/\D/g, '') || DEFAULT_SETTINGS.whatsappNumber,
        deliveryFee: int(body.deliveryFee, 0, 1_000_000),
        deliveryNote: str(body.deliveryNote, 240),
        bank: {
          bankName: str(bank.bankName, 80),
          accountName: str(bank.accountName, 80),
          accountNumber: str(bank.accountNumber, 30),
          note: str(bank.note, 240),
        },
      }
      await store.set(DB_KEY, db)
      return { settings: db.settings }
    }

    if (b === 'orders' && c && method === 'PATCH') {
      const { status } = await readJson(req)
      return { order: await setOrderStatus(c, status) }
    }

    if (b === 'orders' && c && method === 'DELETE') {
      const order = await store.hget(ORDERS, c)
      if (!order) throw new HttpError(404, 'Order not found')
      if (order.stockHeld) {
        const db = await loadDb()
        adjustStock(db, order.items, +1)
        await store.set(DB_KEY, db)
      }
      await store.hdel(ORDERS, c)
      return { ok: true }
    }
  }

  throw new HttpError(404, 'Not found')
}

export default async function handler(req, res) {
  try {
    send(res, 200, await route(req))
  } catch (e) {
    if (e instanceof HttpError) return send(res, e.status, { error: e.message })
    console.error('[api]', e)
    send(res, 500, { error: 'Something went wrong. Please try again.' })
  }
}
