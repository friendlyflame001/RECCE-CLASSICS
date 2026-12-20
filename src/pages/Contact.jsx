import Reveal from '../lib/Reveal.jsx'
import { CONTACT } from '../data/products.js'
import { waLink } from '../lib/format.js'

export default function Contact() {
  return (
    <div className="px-5 pb-28 pt-36 md:px-10 md:pt-48">
      <div className="mx-auto max-w-[1500px]">
        <p className="eyebrow mb-4 text-rcred">Get in touch</p>
        <h1 className="text-[clamp(4.5rem,17vw,12rem)] leading-[0.88] text-cream">
          Let&rsquo;s <span className="block md:inline">Move.</span>
        </h1>
        <p className="mt-8 max-w-lg text-sm leading-relaxed text-cream/55 md:text-base">
          Questions on sizing, colours or delivery? Message us and we will get back to you.
          Ready to buy? Add a piece to your bag and pay by bank transfer. Every piece is 15% off right now.
        </p>

        <div className="mt-14 grid gap-5 md:grid-cols-2 md:gap-8">
          <Reveal>
            <a
              href={waLink()}
              target="_blank"
              rel="noreferrer"
              className="group flex h-full min-h-[280px] flex-col justify-between bg-rcred p-8 text-warmwhite transition-colors hover:bg-[#c42a2f] md:p-12"
            >
              <div className="flex items-start justify-between">
                <p className="eyebrow opacity-75">Ask us anything</p>
                <span className="font-display text-5xl leading-none opacity-40 transition-all group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:opacity-100">&#8599;</span>
              </div>
              <div>
                <h2 className="text-5xl md:text-7xl">WhatsApp</h2>
                <p className="mt-3 text-lg md:text-2xl">{CONTACT.phone}</p>
              </div>
            </a>
          </Reveal>

          <Reveal delay={0.1}>
            <a
              href={CONTACT.tiktokUrl}
              target="_blank"
              rel="noreferrer"
              className="group flex h-full min-h-[280px] flex-col justify-between border border-cream/15 bg-offblack p-8 transition-colors hover:border-cream/45 md:p-12"
            >
              <div className="flex items-start justify-between">
                <p className="eyebrow text-cream/45">Follow the drop</p>
                <span className="font-display text-5xl leading-none text-cream/25 transition-all group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-cream">&#8599;</span>
              </div>
              <div>
                <h2 className="text-5xl text-cream md:text-7xl">TikTok</h2>
                <p className="mt-3 text-lg text-cream/80 md:text-2xl">{CONTACT.tiktokHandle}</p>
              </div>
            </a>
          </Reveal>
        </div>

        <Reveal className="mt-12 flex flex-wrap items-center gap-x-10 gap-y-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-cream/45">
          <span>Based in {CONTACT.location}</span>
          <span>Designs by Zion</span>
        </Reveal>
      </div>
    </div>
  )
}
