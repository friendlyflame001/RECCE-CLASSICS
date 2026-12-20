import { useState } from 'react'
import { adminApi } from './api.js'
import { Btn, Field, Toggle, inputCls } from './ui.jsx'

export default function Settings({ data, reload }) {
  const [s, setS] = useState(data.settings)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')

  const bank = (k) => (e) => setS({ ...s, bank: { ...s.bank, [k]: e.target.value } })

  const save = async () => {
    setBusy(true)
    setMsg('')
    try {
      await adminApi('settings', { method: 'PUT', body: s })
      await reload()
      setMsg('Saved.')
    } catch (e) {
      setMsg(e.message)
    } finally {
      setBusy(false)
    }
  }

  const bankReady = s.bank.accountNumber && s.bank.bankName && s.bank.accountName

  return (
    <div className="max-w-3xl space-y-10">
      <section className="border border-cream/10 bg-offblack p-6">
        <h2 className="font-display text-2xl uppercase">Bank transfer details</h2>
        <p className="mt-2 text-sm text-cream/55">
          Shown to customers after they place an order.{' '}
          {bankReady ? 'Customers will see these details.' : 'Until all three fields are filled, customers are told you will send the account on WhatsApp.'}
        </p>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <Field label="Bank name"><input className={inputCls} value={s.bank.bankName} onChange={bank('bankName')} placeholder="e.g. Access Bank" /></Field>
          <Field label="Account number"><input className={inputCls} inputMode="numeric" value={s.bank.accountNumber} onChange={bank('accountNumber')} placeholder="10 digits" /></Field>
          <Field label="Account name" className="md:col-span-2"><input className={inputCls} value={s.bank.accountName} onChange={bank('accountName')} /></Field>
          <Field label="Extra instruction (optional)" className="md:col-span-2"><input className={inputCls} value={s.bank.note} onChange={bank('note')} placeholder="e.g. Send your receipt within 2 hours" /></Field>
        </div>
      </section>

      <section className="border border-cream/10 bg-offblack p-6">
        <h2 className="font-display text-2xl uppercase">Store</h2>
        <div className="mt-6 space-y-6">
          <Toggle checked={s.storeOpen} onChange={(v) => setS({ ...s, storeOpen: v })} label={s.storeOpen ? 'Store is open for orders' : 'Store is closed (checkout disabled)'} />
          <Toggle checked={s.announcementOn} onChange={(v) => setS({ ...s, announcementOn: v })} label="Show announcement bar" />
          <Field label="Announcement text"><input className={inputCls} value={s.announcement} onChange={(e) => setS({ ...s, announcement: e.target.value })} /></Field>
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="WhatsApp number" hint="Digits only, with country code"><input className={inputCls} value={s.whatsappNumber} onChange={(e) => setS({ ...s, whatsappNumber: e.target.value })} /></Field>
            <Field label="Delivery fee (N)" hint="0 hides the delivery line"><input type="number" min="0" step="100" className={inputCls} value={s.deliveryFee} onChange={(e) => setS({ ...s, deliveryFee: Number(e.target.value) })} /></Field>
            <Field label="Delivery note (optional)" className="md:col-span-2"><input className={inputCls} value={s.deliveryNote} onChange={(e) => setS({ ...s, deliveryNote: e.target.value })} placeholder="Shown under the total at checkout" /></Field>
          </div>
        </div>
      </section>

      <div className="flex items-center gap-4">
        <Btn kind="red" onClick={save} disabled={busy} className="!px-8 !py-3.5">{busy ? 'Saving...' : 'Save settings'}</Btn>
        {msg && <span className="text-sm text-cream/70">{msg}</span>}
      </div>

      <p className="border-t border-cream/10 pt-6 text-xs leading-relaxed text-cream/40">
        The admin password is set with the <code className="text-cream/70">ADMIN_PASSWORD</code> environment variable in Vercel (Project Settings, Environment Variables).
      </p>
    </div>
  )
}
