export default function Marquee({ items, className = '', itemClass = '' }) {
  const row = [...items, ...items]
  return (
    <div className={`overflow-hidden ${className}`} aria-hidden="true">
      <div className="marquee-track">
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0 items-center">
            {row.map((t, i) => (
              <span key={i} className={`flex items-center whitespace-nowrap ${itemClass}`}>
                {t}
                <span className="mx-6 md:mx-10 inline-block h-1.5 w-1.5 rotate-45 bg-rcred" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
