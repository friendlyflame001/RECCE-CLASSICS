import { useState } from 'react'
import { adminApi, thumb } from './api.js'
import { Btn, Field, Modal, Toggle, inputCls } from './ui.jsx'
import { naira } from '../lib/format.js'
import { products as base } from '../data/products.js'

const rowTotal = (row) => Object.values(row).reduce((a, b) => a + b, 0)
const was15 = (price) => Math.round(price / 0.85 / 100) * 100

export default function Catalogue({ data, reload }) {
  const [edit, setEdit] = useState(null)
  const product = edit && data.products.find((p) => p.slug === edit)

  return (
    <div>
      <p className="mb-6 max-w-2xl text-sm text-cream/55">
        Edit prices, descriptions and stock here. Stock counts are only ever shown in this dashboard. The shop only shows whether a size is available.
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.products.map((p) => {
          const total = Object.values(p.stock).reduce((n, r) => n + rowTotal(r), 0)
          return (
            <button key={p.slug} onClick={() => setEdit(p.slug)} className="group border border-cream/10 bg-offblack text-left transition-colors hover:border-cream/40">
              <div className="tile aspect-[16/10]">
                <img src={thumb(p.slug)} alt="" className="cutout" style={{ padding: '6%' }} />
                {p.hidden && <span className="sale-tag !bg-ink !text-cream">Hidden</span>}
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-xl uppercase leading-tight">{p.name}</h3>
                  <div className="text-right text-sm">
                    <p className="font-semibold">{naira(p.price)}</p>
                    <p className="text-xs text-cream/40 line-through">{naira(p.was)}</p>
                  </div>
                </div>
                <p className={`mt-3 text-xs ${total === 0 ? 'text-[#e0686c]' : 'text-cream/55'}`}>{total === 0 ? 'Sold out' : `${total} in stock`}</p>
              </div>
            </button>
          )
        })}
      </div>
      {product && <Editor key={product.slug} product={product} sizes={data.sizes} onClose={() => setEdit(null)} reload={reload} />}
    </div>
  )
}

function Editor({ product, sizes, onClose, reload }) {
  const colors = base.find((b) => b.slug === product.slug).colors
  const [f, setF] = useState({
    name: product.name,
    description: product.description,
    price: product.price,
    was: product.was,
    hidden: product.hidden,
    stock: JSON.parse(JSON.stringify(product.stock)),
  })
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  const setStock = (color, size, v) =>
    setF((x) => ({ ...x, stock: { ...x.stock, [color]: { ...x.stock[color], [size]: Math.max(0, Math.round(Number(v) || 0)) } } }))

  const save = async () => {
    setBusy(true)
    setMsg('')
    try {
      await adminApi(`products/${product.slug}`, { method: 'PUT', body: f })
      await reload()
      onClose()
    } catch (e) {
      setMsg(e.message)
      setBusy(false)
    }
  }

  const pct = f.was > f.price ? Math.round((1 - f.price / f.was) * 100) : 0

  return (
    <Modal title={`Edit ${product.name}`} onClose={onClose} wide>
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Name"><input className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <div className="flex items-end pb-1.5">
          <Toggle checked={!f.hidden} onChange={(v) => setF({ ...f, hidden: !v })} label={f.hidden ? 'Hidden from the shop' : 'Visible in the shop'} />
        </div>
        <Field label="Selling price (N)">
          <input type="number" min="0" step="100" className={inputCls} value={f.price} onChange={(e) => setF({ ...f, price: Number(e.target.value) })} />
        </Field>
        <Field label="Was price, shown struck through (N)" hint={pct ? `Shows as ${pct}% off` : 'Must be higher than the selling price'}>
          <div className="flex gap-2">
            <input type="number" min="0" step="100" className={inputCls} value={f.was} onChange={(e) => setF({ ...f, was: Number(e.target.value) })} />
            <Btn type="button" onClick={() => setF({ ...f, was: was15(f.price) })} className="shrink-0">15% off</Btn>
          </div>
        </Field>
        <Field label="Description" className="md:col-span-2">
          <textarea rows={3} className={inputCls} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
        </Field>
      </div>

      <h3 className="mb-3 mt-8 font-body text-[10px] font-semibold uppercase tracking-[0.25em] text-cream/45">Stock by colour and size (admin only)</h3>
      <div className="overflow-x-auto border border-cream/10">
        <table className="w-full min-w-[520px] text-sm">
          <thead>
            <tr className="border-b border-cream/10 text-[10px] uppercase tracking-[0.2em] text-cream/45">
              <th className="px-4 py-3 text-left font-semibold">Colour</th>
              {sizes.map((s) => <th key={s} className="w-20 px-2 py-3 text-center font-semibold">{s}</th>)}
              <th className="w-16 px-4 py-3 text-right font-semibold">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cream/10">
            {colors.map((c) => (
              <tr key={c.name}>
                <td className="px-4 py-2.5">
                  <span className="mr-2.5 inline-block h-3 w-3 rounded-full border border-cream/30 align-middle" style={{ background: c.swatch }} />
                  {c.name}
                </td>
                {sizes.map((s) => (
                  <td key={s} className="px-2 py-2.5 text-center">
                    <input
                      type="number"
                      min="0"
                      value={f.stock[c.name][s]}
                      onChange={(e) => setStock(c.name, s, e.target.value)}
                      className={`${inputCls} !px-1 text-center ${f.stock[c.name][s] === 0 ? '!text-cream/35' : ''}`}
                      aria-label={`${c.name} ${s}`}
                    />
                  </td>
                ))}
                <td className="px-4 py-2.5 text-right font-semibold">{rowTotal(f.stock[c.name])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {msg && <p className="mt-4 text-sm text-[#e0686c]">{msg}</p>}
      <div className="mt-6 flex justify-end gap-3">
        <Btn onClick={onClose}>Cancel</Btn>
        <Btn kind="red" onClick={save} disabled={busy}>{busy ? 'Saving...' : 'Save changes'}</Btn>
      </div>
    </Modal>
  )
}
