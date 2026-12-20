import { useMemo, useState } from 'react'
import { adminApi } from './api.js'
import { Badge, Btn, Modal, STATUS, inputCls } from './ui.jsx'
import { naira, waLink } from '../lib/format.js'

const FILTERS = ['all', 'awaiting', 'paid', 'delivered', 'cancelled']

const toIntl = (phone) => {
  const d = String(phone).replace(/\D/g, '')
  if (d.startsWith('234')) return d
  if (d.startsWith('0')) return '234' + d.slice(1)
  return d
}

const fmtDate = (s) =>
  new Date(s).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

export default function Orders({ data, reload }) {
  const [filter, setFilter] = useState('all')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(null)

  const counts = useMemo(() => {
    const c = { all: data.orders.length }
    for (const o of data.orders) c[o.status] = (c[o.status] || 0) + 1
    return c
  }, [data.orders])

  const rows = data.orders.filter((o) => {
    if (filter !== 'all' && o.status !== filter) return false
    const s = q.trim().toLowerCase()
    return !s || [o.ref, o.customer.name, o.customer.phone].some((v) => v.toLowerCase().includes(s))
  })
  const current = open && data.orders.find((o) => o.ref === open)

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`border px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors ${
                filter === f ? 'border-cream bg-cream text-ink' : 'border-cream/20 text-cream/70 hover:border-cream'
              }`}
            >
              {f === 'all' ? 'All' : STATUS[f].label} <span className="opacity-50">{counts[f] || 0}</span>
            </button>
          ))}
        </div>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, phone or reference" className={`${inputCls} max-w-xs`} />
      </div>

      <div className="overflow-x-auto border border-cream/10 bg-offblack">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-cream/10 text-[10px] uppercase tracking-[0.25em] text-cream/45">
              <th className="px-5 py-3 font-semibold">Order</th>
              <th className="px-5 py-3 font-semibold">Customer</th>
              <th className="px-5 py-3 font-semibold">Items</th>
              <th className="px-5 py-3 font-semibold">Total</th>
              <th className="px-5 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cream/10">
            {rows.map((o) => (
              <tr key={o.ref} onClick={() => setOpen(o.ref)} className="cursor-pointer hover:bg-cream/5">
                <td className="px-5 py-4">
                  <p className="font-semibold">{o.ref}</p>
                  <p className="text-xs text-cream/45">{fmtDate(o.createdAt)}</p>
                </td>
                <td className="px-5 py-4">
                  <p>{o.customer.name}</p>
                  <p className="text-xs text-cream/45">{o.customer.phone}</p>
                </td>
                <td className="px-5 py-4 text-cream/70">{o.items.reduce((n, i) => n + i.qty, 0)}</td>
                <td className="px-5 py-4 font-semibold">{naira(o.total)}</td>
                <td className="px-5 py-4"><Badge status={o.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <p className="px-5 py-14 text-center text-sm text-cream/40">No orders here.</p>}
      </div>

      {current && <OrderModal order={current} onClose={() => setOpen(null)} reload={reload} />}
    </div>
  )
}

function OrderModal({ order, onClose, reload }) {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const c = order.customer

  const setStatus = async (status) => {
    setBusy(true)
    setErr('')
    try {
      await adminApi(`orders/${order.ref}`, { method: 'PATCH', body: { status } })
      await reload()
    } catch (e) {
      setErr(e.message)
    } finally {
      setBusy(false)
    }
  }

  const remove = async () => {
    if (!window.confirm(`Delete order ${order.ref}? Reserved stock goes back on the shelf.`)) return
    setBusy(true)
    try {
      await adminApi(`orders/${order.ref}`, { method: 'DELETE' })
      await reload()
      onClose()
    } catch (e) {
      setErr(e.message)
      setBusy(false)
    }
  }

  const next = {
    awaiting: [['paid', 'Mark as paid', 'red'], ['cancelled', 'Cancel order', 'line']],
    paid: [['delivered', 'Mark as delivered', 'red'], ['awaiting', 'Back to awaiting', 'line'], ['cancelled', 'Cancel order', 'line']],
    delivered: [['paid', 'Back to paid', 'line']],
    cancelled: [['awaiting', 'Re-open order', 'line']],
  }[order.status]

  return (
    <Modal title={order.ref} onClose={onClose} wide>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Badge status={order.status} />
        <span className="text-xs text-cream/45">Placed {fmtDate(order.createdAt)}</span>
      </div>

      <div className="mt-6 grid gap-8 md:grid-cols-2">
        <div>
          <h3 className="mb-3 font-body text-[10px] font-semibold uppercase tracking-[0.25em] text-cream/45">Customer</h3>
          <p className="font-semibold">{c.name}</p>
          <p className="mt-1 text-sm text-cream/70">{c.phone}</p>
          {c.email && <p className="text-sm text-cream/70">{c.email}</p>}
          <p className="mt-3 text-sm text-cream/70">{c.address}<br />{c.city}, {c.state}</p>
          {c.note && <p className="mt-3 border-l-2 border-cream/25 pl-3 text-sm italic text-cream/60">{c.note}</p>}
          <a
            href={waLink(`Hi ${c.name.split(' ')[0]}, this is RECCE CLASSICS about your order ${order.ref}.`, toIntl(c.phone))}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-block border border-cream/25 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-cream hover:bg-cream hover:text-ink"
          >
            Message on WhatsApp
          </a>
        </div>

        <div>
          <h3 className="mb-3 font-body text-[10px] font-semibold uppercase tracking-[0.25em] text-cream/45">Items</h3>
          <ul className="divide-y divide-cream/10 border-y border-cream/10">
            {order.items.map((i) => (
              <li key={i.slug + i.color + i.size} className="flex justify-between gap-4 py-3 text-sm">
                <div>
                  <p className="font-semibold">{i.name}</p>
                  <p className="text-xs text-cream/50">{i.color} / {i.size} / Qty {i.qty}</p>
                </div>
                <span>{naira(i.price * i.qty)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-3 space-y-1 text-sm text-cream/70">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{naira(order.subtotal)}</dd></div>
            {order.deliveryFee > 0 && <div className="flex justify-between"><dt>Delivery</dt><dd>{naira(order.deliveryFee)}</dd></div>}
            <div className="flex justify-between pt-1 text-lg font-semibold text-cream"><dt>Total</dt><dd>{naira(order.total)}</dd></div>
          </dl>
        </div>
      </div>

      {err && <p className="mt-5 text-sm text-[#e0686c]">{err}</p>}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-cream/10 pt-5">
        <div className="flex flex-wrap gap-2">
          {next.map(([status, label, kind]) => (
            <Btn key={status} kind={kind} disabled={busy} onClick={() => setStatus(status)}>{label}</Btn>
          ))}
        </div>
        <button onClick={remove} disabled={busy} className="text-[11px] uppercase tracking-[0.2em] text-cream/40 hover:text-[#e0686c]">Delete</button>
      </div>
      <p className="mt-4 text-[11px] text-cream/35">Stock is reserved when an order is placed and returned to the shelf if you cancel or delete it.</p>
    </Modal>
  )
}
