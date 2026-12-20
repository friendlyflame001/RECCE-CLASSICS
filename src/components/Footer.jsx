import { Link } from 'react-router-dom'
import { CONTACT } from '../data/products.js'
import { waLink } from '../lib/format.js'
import TM, { Logo } from './TM.jsx'

export default function Footer() {
  return (
    <footer className="relative border-t border-cream/10 bg-offblack">
      <div className="mx-auto max-w-[1500px] px-5 pb-8 pt-16 md:px-10 md:pt-24">
        <div className="grid gap-14 md:grid-cols-12">
          <div className="md:col-span-5">
            <Logo src="/assets/brand/recce-logo-full-white.png" imgClass="h-24 w-auto md:h-28" tmClass="text-sm md:text-base text-cream" />
            <p className="mt-7 font-serifx text-2xl italic text-cream/75 md:text-3xl">
              Dream Bigger. Move Different.
            </p>
            <p className="mt-3 text-[11px] uppercase tracking-[0.3em] text-cream/40">
              Luxury streetwear. Minimal branding.
            </p>
          </div>

          <div className="md:col-span-3">
            <h4 className="mb-5 font-body text-[11px] font-semibold uppercase tracking-[0.35em] text-cream/40">Explore</h4>
            <ul className="space-y-3 text-[13px] font-medium uppercase tracking-[0.2em]">
              {[
                ['/shop', 'Shop Drop 001'],
                ['/lookbook', 'Lookbook'],
                ['/contact', 'Contact'],
              ].map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className="ulink text-cream/80 hover:text-cream">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h4 className="mb-5 font-body text-[11px] font-semibold uppercase tracking-[0.35em] text-cream/40">Contact</h4>
            <ul className="space-y-3 text-sm text-cream/80">
              <li>
                <a href={waLink()} target="_blank" rel="noreferrer" className="ulink">WhatsApp {CONTACT.phone}</a>
              </li>
              <li>
                <a href={CONTACT.tiktokUrl} target="_blank" rel="noreferrer" className="ulink">TikTok {CONTACT.tiktokHandle}</a>
              </li>
              <li className="text-cream/45">{CONTACT.location}</li>
            </ul>
            <a href={waLink()} target="_blank" rel="noreferrer" className="btn btn-line mt-7">
              Chat on WhatsApp
            </a>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t border-cream/10 pt-6 text-[11px] uppercase tracking-[0.22em] text-cream/40 md:flex-row md:items-center md:justify-between">
          <span>&copy; {new Date().getFullYear()} RECCE CLASSICS<TM />. Drop 001</span>
          <span className="text-cream/60">Designs by Zion</span>
        </div>
      </div>
    </footer>
  )
}
