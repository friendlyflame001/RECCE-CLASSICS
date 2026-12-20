import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../store/StoreContext.jsx'
import { naira, NIGERIAN_STATES } from '../lib/format.js'

const input =
  'w-full border border-cream/20 bg-transparent px-4 py-3.5 text-[15px] text-cream placeholder:text-cream/30 outline-none transition-colors focus:border-cream'

function Field({ label, optional, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.25em] text-cream/50">
        {label} {optional && <span className="normal-case tracking-normal text-cream/30">(optional)</span>}
      </span>
      {children}
    </label>
  )
}

export default function Checkout() {
  const { lines, subtotal, settings, clear, setQty, refresh } = useStore()
  const navigate = useNavigate()
  const [f, setF] = useState({ name: '', phone: '', email: '', address: '', city: '', state: '', note: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const set = (k) => (e) => setF((v) => ({ ...v, [k]: e.target.value }))
  const fee = Number(settings.deliveryFee) || 0

  if (!lines.length) {
    return (
      <div className="px-5 pb-32 pt-44 text-center md:px-10">
        <h1 className="text-6xl text-cream md:text-8xl">Your bag is empty</h1>
        <Link to="/shop" className="btn btn-cream mt-10">Shop Drop 001</Link>
      </div>
    )
  }

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: f,
          items: lines.map((l) => ({ slug: l.slug, color: l.color.name, size: l.size, qty: l.qty })),
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        refresh()
        throw new Error(data.error || 'Could not place your order. Please try again.')
      }
      clear()
      navigate(`/order/${data.order.ref}`, { replace: true })
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <div className="px-5 pb-28 pt-36 md:px-10 md:pt-48">
      <div className="mx-auto max-w-[1500px]">
        <p className="eyebrow mb-4 text-rcred">Checkout</p>
        <h1 className="text-[clamp(3.5rem,10vw,8rem)] leading-[0.9] text-cream">Delivery details</h1>

        <form onSubmit={submit} className="mt-12 grid gap-12 lg:grid-cols-12 lg:gap-20">
          <div className="space-y-6 lg:col-span-7">
            <div className="grid gap-6 md:grid-cols-2">
              <Field label="Full name">
                <input required className={input} value={f.name} onChange={set('name')} autoComplete="name" placeholder="Your full name" />
              </Field>
              <Field label="Phone / WhatsApp">
                <input required type="tel" className={input} value={f.phone} onChange={set('phone')} autoComplete="tel" placeholder="0801 234 5678" />
              </Field>
            </div>
            <Field label="Email" optional>
              <input type="email" className={input} value={f.email} onChange={set('email')} autoComplete="email" placeholder="you@example.com" />
            </Field>
            <Field label="Delivery address">
              <input required className={input} value={f.address} onChange={set('address')} autoComplete="street-address" placeholder="House number and street" />
            </Field>
            <div className="grid gap-6 md:grid-cols-2">
              <Field label="City / Town">
                <input required className={input} value={f.city} onChange={set('city')} autoComplete="address-level2" />
              </Field>
              <Field label="State">
                <select required className={`${input} appearance-none`} value={f.state} onChange={set('state')} autoComplete="address-level1">
                  <option value="" className="bg-ink">Select state</option>
                  {NIGERIAN_STATES.map((s) => (
                    <option key={s} value={s} className="bg-ink">{s}</option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="Order note" optional>
              <textarea rows={3} className={input} value={f.note} onChange={set('note')} placeholder="Anything we should know" />
            </Field>
          </div>

          <aside className="lg:col-span-5">
            <div className="border border-cream/12 bg-offblack p-6 md:p-8 lg:sticky lg:top-28">
              <h2 className="mb-6 text-3xl text-cream">Order summary</h2>
              <ul className="divide-y divide-cream/10">
                {lines.map((l) => (
                  <li key={`${l.slug}${l.color.name}${l.size}`} className="flex gap-4 py-4">
                    <div className="tile h-20 w-[68px] shrink-0">
                      <img src={l.image} alt="" className="cutout" style={{ padding: '6%' }} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-lg uppercase leading-tight text-cream">{l.product.name}</p>
                      <p className="mt-1 text-[12px] text-cream/50">{l.color.name} / {l.size} / Qty {l.qty}</p>
                      <button type="button" onClick={() => setQty(l, 0)} className="mt-1 text-[11px] uppercase tracking-[0.2em] text-cream/40 hover:text-cream">Remove</button>
                    </div>
                    <span className="text-sm font-semibold text-cream">{naira(l.product.price * l.qty)}</span>
                  </li>
                ))}
              </ul>

              <dl className="mt-4 space-y-2 border-t border-cream/10 pt-5 text-sm">
                <div className="flex justify-between text-cream/70"><dt>Subtotal</dt><dd>{naira(subtotal)}</dd></div>
                {fee > 0 && <div className="flex justify-between text-cream/70"><dt>Delivery</dt><dd>{naira(fee)}</dd></div>}
                <div className="flex items-baseline justify-between pt-2 text-cream">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.3em]">Total</dt>
                  <dd className="text-3xl font-semibold">{naira(subtotal + fee)}</dd>
                </div>
              </dl>
              {settings.deliveryNote && <p className="mt-3 text-[12px] text-cream/45">{settings.deliveryNote}</p>}

              {error && <p role="alert" className="mt-5 border border-rcred/60 bg-rcred/10 px-4 py-3 text-sm text-warmwhite">{error}</p>}

              <button type="submit" disabled={busy || !settings.storeOpen} className="btn btn-red mt-6 w-full !py-5 disabled:opacity-50">
                {!settings.storeOpen ? 'Store closed' : busy ? 'Placing order...' : 'Place order'}
              </button>
              <p className="mt-4 text-[12px] leading-relaxed text-cream/45">
                You pay by bank transfer. We show the account details on the next page and reserve your items while you pay.
              </p>
            </div>
          </aside>
        </form>
      </div>
    </div>
  )
}
