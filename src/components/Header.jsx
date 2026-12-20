import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { waLink } from '../lib/format.js'
import { CONTACT } from '../data/products.js'
import { useStore } from '../store/StoreContext.jsx'
import { Logo } from './TM.jsx'

const LINKS = [
  { to: '/shop', label: 'Shop' },
  { to: '/lookbook', label: 'Lookbook' },
  { to: '/contact', label: 'Contact' },
]

export default function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const { settings, count, setBagOpen } = useStore()

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 30)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-[900]">
        {settings.announcement && (
          <div
            className={`overflow-hidden bg-rcred text-warmwhite text-center transition-[max-height] duration-500 ${
              scrolled ? 'max-h-0' : 'max-h-10'
            }`}
          >
            <p className="px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.3em]">{settings.announcement}</p>
          </div>
        )}

        <div
          className={`transition-colors duration-500 ${
            scrolled || open ? 'bg-ink/92 backdrop-blur-md border-b border-cream/10' : 'border-b border-transparent'
          }`}
        >
          <div className="mx-auto flex h-16 max-w-[1500px] items-center justify-between px-5 md:h-20 md:px-10">
            <Link to="/" aria-label="RECCE CLASSICS home" className="shrink-0">
              <Logo src="/assets/brand/rcc-logo-white.png" imgClass="h-8 w-auto md:h-10" tmClass="text-[8px] md:text-[10px] text-cream" />
            </Link>

            <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-10 md:flex">
              {LINKS.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  className={({ isActive }) =>
                    `ulink text-[11px] font-semibold uppercase tracking-[0.3em] transition-colors ${
                      isActive ? 'text-cream' : 'text-cream/60 hover:text-cream'
                    }`
                  }
                >
                  {l.label}
                </NavLink>
              ))}
            </nav>

            <div className="flex items-center gap-2 md:gap-3">
              <button onClick={() => setBagOpen(true)} className="btn btn-red !px-5 !py-3 md:!px-6" aria-label={`Open bag, ${count} items`}>
                Bag <span className="ml-1 grid h-5 min-w-5 place-items-center rounded-full bg-warmwhite px-1 text-[10px] font-bold tracking-normal text-rcred">{count}</span>
              </button>
              <button
                onClick={() => setOpen((o) => !o)}
                aria-label="Menu"
                aria-expanded={open}
                className="-mr-2 flex flex-col gap-[7px] p-2 md:hidden"
              >
                <span className={`block h-[2px] w-7 bg-cream transition-transform duration-300 ${open ? 'translate-y-[9px] rotate-45' : ''}`} />
                <span className={`block h-[2px] w-7 bg-cream transition-opacity duration-300 ${open ? 'opacity-0' : ''}`} />
                <span className={`block h-[2px] w-7 bg-cream transition-transform duration-300 ${open ? '-translate-y-[9px] -rotate-45' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* mobile menu */}
      <div
        className={`fixed inset-0 z-[850] flex flex-col justify-between bg-ink px-6 pb-10 pt-28 transition-[opacity,visibility] duration-500 md:hidden ${
          open ? 'visible opacity-100' : 'invisible opacity-0'
        }`}
      >
        <nav className="flex flex-col gap-2">
          {[{ to: '/', label: 'Home' }, ...LINKS].map((l, i) => (
            <Link
              key={l.to}
              to={l.to}
              className="font-display text-6xl uppercase leading-[1.1] text-cream transition-colors hover:text-rcred"
              style={open ? { animation: `fadeUp .6s ${0.06 * i + 0.1}s both` } : undefined}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="space-y-5">
          <a href={waLink()} target="_blank" rel="noreferrer" className="btn btn-line w-full">
            Chat on WhatsApp
          </a>
          <div className="flex justify-between text-[11px] uppercase tracking-[0.25em] text-cream/50">
            <a href={CONTACT.tiktokUrl} target="_blank" rel="noreferrer">TikTok {CONTACT.tiktokHandle}</a>
            <span>{CONTACT.location}</span>
          </div>
        </div>
      </div>
    </>
  )
}
