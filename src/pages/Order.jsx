import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { naira, paidMessage, waLink } from '../lib/format.js'
import TM from '../components/TM.jsx'

const STATUS = {
  awaiting: ['Awaiting payment', 'bg-[#d9a441] text-ink'],
  paid: ['Payment confirmed', 'bg-[#4caf7a] text-ink'],
  delivered: ['Delivered', 'bg-cream text-ink'],
  cancelled: ['Cancelled', 'bg-cream/20 text-cream'],
}

function CopyRow({ label, value, strong }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      /* clipboard unavailable */
    }
  }
  return (
    <div className="flex items-center justify-between gap-4 border-b border-cream/10 py-4 last:border-0">
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-cream/40">{label}</p>
        <p className={`mt-1 truncate text-cream ${strong ? 'font-display text-3xl tracking-wider md:text-4xl' : 'text-lg'}`}>{value}</p>
      </div>
      <button onClick={copy} className="shrink-0 border border-cream/25 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-cream transition-colors hover:bg-cream hover:text-ink">
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  )
}

export default function Order() {
  const { ref } = useParams()
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    fetch(`/api/orders/${ref}`)
      .then(async (r) => {
        const d = await r.json().catch(() => ({}))
        if (!r.ok) throw new Error(d.error || 'Order not found')
        if (alive) setOrder(d.order)
      })
      .catch((e) => alive && setError(e.message))
    return () => {
      alive = false
    }
  }, [ref])

  if (error)
    return (
      <div className="px-5 pb-32 pt-44 text-center md:px-10">
        <h1 className="text-6xl text-cream md:text-8xl">Order not found</h1>
        <p className="mt-4 text-cream/55">{error}</p>
        <Link to="/shop" className="btn btn-cream mt-10">Back to shop</Link>
      </div>
    )
  if (!order) return <div className="min-h-[70vh]" />

  const bank = order.bank || {}
  const hasBank = Boolean(bank.accountNumber)
  const [statusLabel, statusClass] = STATUS[order.status] || STATUS.awaiting
  const wa = order.whatsappNumber

  return (
    <div className="px-5 pb-28 pt-36 md:px-10 md:pt-48">
      <div className="mx-auto max-w-[1500px]">
        <span className={`inline-block px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] ${statusClass}`}>{statusLabel}</span>
        <h1 className="mt-5 text-[clamp(3.5rem,10vw,8rem)] leading-[0.9] text-cream">
          Thank you.<br />Order placed.
        </h1>
        <p className="mt-6 max-w-xl text-cream/60">
          Your items are reserved. Complete your payment by bank transfer, then send us your receipt so we can confirm and arrange delivery.
        </p>

        <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="space-y-8 lg:col-span-7">
            {order.status === 'awaiting' && (
              <section className="border border-cream/15 bg-offblack p-6 md:p-10">
                <p className="eyebrow mb-6 text-rcred">Pay by bank transfer</p>
                {hasBank ? (
                  <>
                    <CopyRow label="Bank" value={bank.bankName} />
                    <CopyRow label="Account name" value={bank.accountName} />
                    <CopyRow label="Account number" value={bank.accountNumber} strong />
                    <CopyRow label="Amount to transfer" value={naira(order.total)} />
                    <CopyRow label="Narration / reference" value={order.ref} />
                    {bank.note && <p className="mt-5 text-sm text-cream/55">{bank.note}</p>}
                  </>
                ) : (
                  <div>
                    <p className="font-serifx text-3xl italic text-cream/90">We will send you our account details on WhatsApp.</p>
                    <p className="mt-3 text-sm text-cream/55">
                      Message us with your order reference <strong className="text-cream">{order.ref}</strong> and we will reply with the account to pay into.
                    </p>
                    <a href={waLink(`Hi RECCE CLASSICS, I just placed order ${order.ref} (${naira(order.total)}). Please send me the account details.`, wa)} target="_blank" rel="noreferrer" className="btn btn-red mt-6">
                      Get account details
                    </a>
                  </div>
                )}
              </section>
            )}

            {order.status === 'awaiting' && hasBank && (
              <section className="grid gap-px border border-cream/10 bg-cream/10 md:grid-cols-3">
                {[
                  ['01', 'Transfer', `Send exactly ${naira(order.total)} to the account above.`],
                  ['02', 'Use the reference', `Put ${order.ref} as your transfer narration.`],
                  ['03', 'Send your receipt', 'Share the payment receipt with us on WhatsApp.'],
                ].map(([n, t, d]) => (
                  <div key={n} className="bg-ink p-6">
                    <p className="font-display text-4xl text-rcred/80">{n}</p>
                    <h3 className="mt-4 text-2xl text-cream">{t}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-cream/55">{d}</p>
                  </div>
                ))}
              </section>
            )}

            {order.status === 'awaiting' && (
              <a href={waLink(paidMessage(order), wa)} target="_blank" rel="noreferrer" className="btn btn-red w-full !py-5 md:w-auto">
                I have paid, send receipt on WhatsApp <span className="arrow">&rarr;</span>
              </a>
            )}
            {order.status === 'paid' && <p className="text-lg text-cream/80">Payment confirmed. We are getting your order ready.</p>}
            {order.status === 'delivered' && <p className="text-lg text-cream/80">This order has been delivered. Thank you for choosing RECCE CLASSICS<TM />.</p>}
            {order.status === 'cancelled' && <p className="text-lg text-cream/80">This order was cancelled. Message us if this is a mistake.</p>}
          </div>

          <aside className="lg:col-span-5">
            <div className="border border-cream/12 p-6 md:p-8">
              <div className="flex items-baseline justify-between">
                <h2 className="text-3xl text-cream">Order</h2>
                <span className="font-display text-2xl tracking-wider text-cream/60">{order.ref}</span>
              </div>
              <ul className="mt-5 divide-y divide-cream/10">
                {order.items.map((it) => (
                  <li key={`${it.slug}${it.color}${it.size}`} className="flex justify-between gap-4 py-3.5 text-sm">
                    <div>
                      <p className="font-semibold text-cream">{it.name}</p>
                      <p className="text-[12px] text-cream/50">{it.color} / {it.size} / Qty {it.qty}</p>
                    </div>
                    <span className="text-cream">{naira(it.price * it.qty)}</span>
                  </li>
                ))}
              </ul>
              <dl className="mt-3 space-y-2 border-t border-cream/10 pt-4 text-sm text-cream/70">
                <div className="flex justify-between"><dt>Subtotal</dt><dd>{naira(order.subtotal)}</dd></div>
                {order.deliveryFee > 0 && <div className="flex justify-between"><dt>Delivery</dt><dd>{naira(order.deliveryFee)}</dd></div>}
                <div className="flex items-baseline justify-between pt-2 text-cream">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.3em]">Total</dt>
                  <dd className="text-2xl font-semibold">{naira(order.total)}</dd>
                </div>
              </dl>
            </div>
            <p className="mt-5 text-[12px] text-cream/40">Keep this page or save your reference. You can come back to it any time at this link.</p>
          </aside>
        </div>
      </div>
    </div>
  )
}
