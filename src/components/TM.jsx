/* Superscript trademark mark.
   <TM />            inline, next to body or small text
   <TM display />    next to giant display type (hero headline)
   <Logo ... />      logo image with the mark pinned to its top-right corner */

export default function TM({ display = false, className = '' }) {
  return (
    <sup className={`${display ? 'tm-display' : 'tm'} ${className}`} aria-hidden="true">
      &trade;
    </sup>
  )
}

export function Logo({ src, alt = 'RECCE CLASSICS', className = '', imgClass = '', tmClass = '' }) {
  return (
    <span className={`logo-wrap ${className}`}>
      <img src={src} alt={`${alt}\u2122`} className={imgClass} />
      <span className={`logo-tm ${tmClass}`} aria-hidden="true">&trade;</span>
    </span>
  )
}
