import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Btn, Field, inputCls, Stat, Badge } from './ui.jsx'
import { Logo } from '../components/TM.jsx'
import Orders from './Orders.jsx'
import Catalogue from './Catalogue.jsx'
import Settings from './Settings.jsx'
import { naira } from '../lib/format.js'

import { adminApi, TOKEN } from './api.js'

const TABS = [
  ['overview', 'Overview'],
  ['orders', 'Orders'],
  ['products', 'Products and stock'],
  ['settings', 'Settings'],
]

export default function AdminApp() {
  const [authed, setAuthed] = useState(() => Boolean(localStorage.getItem(TOKEN)))
  const [data, setData] = useState(null)
  const [tab, setTab] = useState('overview')
  const [error, setError] = useState('')

  const signOut = useCallback(() => {
    localStorage.removeItem(TOKEN)
    setAuthed(false)
    setData(null)
  }, [])

  const reload = useCallback(async () => {
    try {
      setData(await adminApi('overview'))
      setError('')
    } catch (e) {
      if (e.status === 401) signOut()
      else setError(e.message)
    }
  }, [signOut])

  useEffect(() => {
    if (!authed) return
    reload()
    const t = setInterval(reload, 60000)
    return () => clearInterval(t)
  }, [authed, reload])

  useEffect(() => {
    document.title = 'RECCE CLASSICS\u2122 Admin'
  }, [])

  if (!authed) return <Login onDone={() => setAuthed(true)} />

  return (
    <div className="min-h-screen bg-ink text-cream">
      <header className="sticky top-0 z-50 border-b border-cream/10 bg-ink/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-5 py-3 md:px-8">
          <div className="flex items-center gap-4">
            <Logo src="/assets/brand/rcc-logo-white.png" imgClass="h-8 w-auto" tmClass="text-[8px] text-cream" />
            <span className="hidden border-l border-cream/20 pl-4 text-[11px] font-semibold uppercase tracking-[0.3em] text-cream/50 sm:block">Admin</span>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/" className="hidden px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-cream/60 hover:text-cream sm:block">View site</Link>
            <Btn onClick={reload}>Refresh</Btn>
            <Btn onClick={signOut}>Sign out</Btn>
          </div>
        </div>
        <nav className="mx-auto flex max-w-[1400px] gap-1 overflow-x-auto px-5 md:px-8">
          {TABS.map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`whitespace-nowrap border-b-2 px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.22em] transition-colors ${
                tab === id ? 'border-rcred text-cream' : 'border-transparent text-cream/45 hover:text-cream'
              }`}
            >
              {label}
              {id === 'orders' && data?.orders.some((o) => o.status === 'awaiting') && (
                <span className="ml-2 inline-grid h-5 min-w-5 place-items-center rounded-full bg-rcred px-1 text-[10px] text-warmwhite">
                  {data.orders.filter((o) => o.status === 'awaiting').length}
                </span>
              )}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-[1400px] px-5 py-8 md:px-8">
        {error && <p className="mb-6 border border-rcred/60 bg-rcred/10 px-4 py-3 text-sm">{error}</p>}
        {data && !data.durable && (
          <div className="mb-6 border border-[#d9a441]/50 bg-[#d9a441]/10 px-4 py-3 text-sm text-[#e6b858]">
            <strong>Storage not connected.</strong>{' '}
            {import.meta.env.DEV
              ? 'Data is saved to a local file (.data/db.json) while developing.'
              : 'Orders, stock and settings will NOT persist on Vercel. Add "Upstash for Redis" from the Vercel Marketplace (Storage tab), then redeploy.'}
          </div>
        )}
        {!data ? (
          <p className="py-20 text-center text-cream/40">Loading...</p>
        ) : tab === 'overview' ? (
          <Overview data={data} go={setTab} />
        ) : tab === 'orders' ? (
          <Orders data={data} reload={reload} />
        ) : tab === 'products' ? (
          <Catalogue data={data} reload={reload} />
        ) : (
          <Settings data={data} reload={reload} />
        )}
      </main>
    </div>
  )
}

/* ------------------------------------------------------------------ */

function Login({ onDone }) {
  const [pw, setPw] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setErr('')
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pw }),
      })
      const d = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(d.error || 'Could not sign in')
      localStorage.setItem(TOKEN, d.token)
      onDone()
    } catch (e2) {
      setErr(e2.message)
      setBusy(false)
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-ink px-5">
      <form onSubmit={submit} className="w-full max-w-sm border border-cream/12 bg-offblack p-8">
        <div className="text-center"><Logo src="/assets/brand/rcc-logo-white.png" imgClass="h-12 w-auto" tmClass="text-[10px] text-cream" /></div>
        <h1 className="mt-6 text-center font-display text-3xl uppercase text-cream">Admin</h1>
        <Field label="Password" className="mt-7">
          <input type="password" autoFocus className={inputCls} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" />
        </Field>
        {err && <p className="mt-4 text-sm text-[#e0686c]">{err}</p>}
        <Btn kind="red" type="submit" disabled={busy || !pw} className="mt-6 w-full !py-3.5">
          {busy ? 'Signing in...' : 'Sign in'}
        </Btn>
        <Link to="/" className="mt-6 block text-center text-[11px] uppercase tracking-[0.2em] text-cream/40 hover:text-cream">Back to site</Link>
      </form>
    </div>
  )
}

/* ------------------------------------------------------------------ */

function Overview({ data, go }) {
  const { orders, products, sizes } = data
  const open = orders.filter((o) => o.status === 'awaiting')
  const done = orders.filter((o) => o.status === 'paid' || o.status === 'delivered')
  const revenue = done.reduce((n, o) => n + o.total, 0)
  const units = products.reduce((n, p) => n + Object.values(p.stock).reduce((a, r) => a + Object.values(r).reduce((x, y) => x + y, 0), 0), 0)

  const lowRows = []
  for (const p of products)
    for (const [color, row] of Object.entries(p.stock)) {
      const out = sizes.filter((s) => row[s] === 0)
      const low = sizes.filter((s) => row[s] === 1)
      const total = sizes.reduce((n, s) => n + row[s], 0)
      if (total === 0 || low.length) lowRows.push({ p, color, total, low, out })
    }

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Awaiting payment" value={open.length} sub={naira(open.reduce((n, o) => n + o.total, 0))} />
        <Stat label="Paid revenue" value={naira(revenue)} sub={`${done.length} order${done.length === 1 ? '' : 's'}`} />
        <Stat label="All orders" value={orders.length} />
        <Stat label="Units in stock" value={units} sub="Only visible here" />
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <section>
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className="font-display text-2xl uppercase">Recent orders</h2>
            <button onClick={() => go('orders')} className="text-[11px] uppercase tracking-[0.2em] text-cream/50 hover:text-cream">View all</button>
          </div>
          <div className="divide-y divide-cream/10 border border-cream/10 bg-offblack">
            {orders.slice(0, 6).map((o) => (
              <button key={o.ref} onClick={() => go('orders')} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left hover:bg-cream/5">
                <div>
                  <p className="font-semibold">{o.customer.name}</p>
                  <p className="text-xs text-cream/45">{o.ref} / {new Date(o.createdAt).toLocaleDateString('en-GB')}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm">{naira(o.total)}</span>
                  <Badge status={o.status} />
                </div>
              </button>
            ))}
            {!orders.length && <p className="px-5 py-10 text-center text-sm text-cream/40">No orders yet.</p>}
          </div>
        </section>

        <section>
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className="font-display text-2xl uppercase">Low stock</h2>
            <button onClick={() => go('products')} className="text-[11px] uppercase tracking-[0.2em] text-cream/50 hover:text-cream">Manage</button>
          </div>
          <div className="divide-y divide-cream/10 border border-cream/10 bg-offblack">
            {lowRows.map((r) => (
              <div key={r.p.slug + r.color} className="flex items-center justify-between gap-4 px-5 py-4">
                <div>
                  <p className="font-semibold">{r.p.name}</p>
                  <p className="text-xs text-cream/45">{r.color}</p>
                </div>
                <p className="text-right text-xs">
                  {r.total === 0 ? (
                    <span className="text-[#e0686c]">Sold out</span>
                  ) : (
                    <span className="text-[#e6b858]">Last one in {r.low.join(', ')}</span>
                  )}
                </p>
              </div>
            ))}
            {!lowRows.length && <p className="px-5 py-10 text-center text-sm text-cream/40">Stock looks healthy.</p>}
          </div>
        </section>
      </div>
    </div>
  )
}

