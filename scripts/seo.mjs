// Post-build SEO step. Runs after `vite build`.
//  - writes a copy of index.html for each public route with its own title,
//    description, canonical URL and social tags (so crawlers get the right
//    head without running JavaScript)
//  - writes sitemap.xml
//  - swaps the default origin for SITE_URL when that env var is set
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { products } from '../src/data/products.js'

const DEFAULT_ORIGIN = 'https://recce-classics.vercel.app'
const ORIGIN = (process.env.SITE_URL || DEFAULT_ORIGIN).replace(/\/+$/, '')
const DIST = new URL('../dist/', import.meta.url).pathname
const BRAND = 'RECCE CLASSICS\u2122'

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const abs = (p) => (p.startsWith('http') ? p : ORIGIN + p)
const swapOrigin = (s) => s.split(DEFAULT_ORIGIN).join(ORIGIN)

if (!existsSync(join(DIST, 'index.html'))) throw new Error('Run vite build first')
const template = readFileSync(join(DIST, 'index.html'), 'utf8')

const routes = [
  { path: '/', home: true },
  {
    path: '/shop',
    title: `Shop Drop 001 | ${BRAND}`,
    description: 'Shop RECCE CLASSICS: ringer tees, cropped long sleeves, balloon joggers, wide-leg shorts and armless tops. Nigerian streetwear, 15% off, pay by bank transfer.',
  },
  {
    path: '/lookbook',
    title: `Lookbook | ${BRAND}`,
    description: 'The RECCE CLASSICS lookbook: Drop 001 Nigerian streetwear, minimal branding and clean contrast trims.',
  },
  {
    path: '/contact',
    title: `Contact | ${BRAND}`,
    description: 'Contact RECCE CLASSICS on WhatsApp or TikTok for sizing, orders and delivery in Nigeria.',
  },
  ...products.map((p) => ({
    path: `/product/${p.slug}`,
    title: `${p.name} | ${BRAND}`,
    description: p.description,
    image: p.colors[0].views[0][1],
  })),
]

function render(route) {
  let html = template
  const url = ORIGIN + (route.path === '/' ? '/' : route.path)
  const set = (re, val) => {
    if (!re.test(html)) throw new Error(`SEO template is missing ${re}`)
    html = html.replace(re, val)
  }
  if (!route.home) {
    set(/<title>[\s\S]*?<\/title>/, `<title>${esc(route.title)}</title>`)
    set(/(<meta name="description" content=")[^"]*(")/, `$1${esc(route.description)}$2`)
    set(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(route.title)}$2`)
    set(/(<meta property="og:description" content=")[^"]*(")/, `$1${esc(route.description)}$2`)
    set(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${esc(route.title)}$2`)
    set(/(<meta name="twitter:description" content=")[^"]*(")/, `$1${esc(route.description)}$2`)
    // The home-only fallback copy is not shown on other pages.
    set(/<!--seo-static-->[\s\S]*?<!--\/seo-static-->/, '')
    if (route.image) {
      set(/(<meta property="og:image" content=")[^"]*(")/, `$1${abs(route.image)}$2`)
      set(/(<meta name="twitter:image" content=")[^"]*(")/, `$1${abs(route.image)}$2`)
    }
  }
  set(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`)
  set(/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`)
  return swapOrigin(html)
}

for (const r of routes) {
  const html = render(r)
  if (r.path === '/') writeFileSync(join(DIST, 'index.html'), html)
  else {
    const dir = join(DIST, r.path)
    mkdirSync(dir, { recursive: true })
    writeFileSync(join(dir, 'index.html'), html)
  }
}

const today = new Date().toISOString().slice(0, 10)
const urls = routes.map((r) => {
  const priority = r.home ? '1.0' : r.path === '/shop' ? '0.9' : r.path.startsWith('/product/') ? '0.8' : '0.5'
  return `  <url>\n    <loc>${ORIGIN}${r.path === '/' ? '/' : r.path}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${priority}</priority>\n  </url>`
})
writeFileSync(
  join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
)

for (const f of ['robots.txt']) {
  const p = join(DIST, f)
  if (existsSync(p)) writeFileSync(p, swapOrigin(readFileSync(p, 'utf8')))
}
console.log(`SEO: ${routes.length} pages + sitemap.xml for ${ORIGIN}`)
