// RECCE CLASSICS, Drop 001.
// `price` is the constant selling price. `was` is the slashed-from price,
// set so that `price` is 15% off (price / 0.85, rounded to the nearest N100).

const P = '/assets/products/'

export const DISCOUNT = 15
export const SIZES = ['S', 'M', 'L', 'XL', 'XXL']

export const CONTACT = {
  tiktokHandle: '@recceclassic2',
  tiktokUrl: 'https://www.tiktok.com/@recceclassic2',
  phone: '+234 706 622 6234',
  whatsappNumber: '2347066226234',
  location: 'Nigeria',
}

export const products = [
  {
    slug: 'contrast-ringer-tee',
    name: 'Contrast Ringer Tee',
    type: 'Round Neck',
    category: 'Tops',
    price: 25000,
    was: 29400,
    blurb: 'Oversized round neck with contrast trims and a single RCC mark.',
    description:
      'Oversized round-neck ringer tee with a contrast neck rib and sleeve cuffs, finished with an RCC chest logo. Both colourways carry "Dream Bigger. Move Different." printed small on the lower back.',
    details: [
      'Oversized fit, round neck',
      'Contrast neck rib and sleeve cuffs',
      'RCC chest logo',
      'Tagline printed on the lower back',
    ],
    colors: [
      { name: 'Black / White trim', swatch: '#141315', trim: '#F4F1EA', views: [['Front', P + 'ringer-tee-black-front.webp'], ['Back', P + 'ringer-tee-black-back.webp']] },
      { name: 'Blue / White trim', swatch: '#2A4FA8', trim: '#F4F1EA', views: [['Front', P + 'ringer-tee-blue-front.webp'], ['Back', P + 'ringer-tee-blue-back.webp']] },
    ],
  },
  {
    slug: 'cropped-long-sleeve',
    name: 'Cropped Long Sleeve',
    type: 'Long Sleeve',
    category: 'Tops',
    price: 30000,
    was: 35300,
    blurb: 'Boxy, cropped and textured. Three colourways, one silhouette.',
    description:
      'Boxy cropped fit in a textured fabric with a small RCC chest logo. Three colourways, one silhouette.',
    details: ['Boxy cropped fit', 'Textured fabric', 'Small RCC chest logo'],
    colors: [
      { name: 'Black', swatch: '#141315', views: [['Front', P + 'cropped-longsleeve-black.webp'], ['Back', P + 'cropped-longsleeve-black-back.webp']] },
      { name: 'White', swatch: '#F4F1EA', views: [['Front', P + 'cropped-longsleeve-white.webp'], ['Back', P + 'cropped-longsleeve-white-back.webp']] },
      { name: 'Blue', swatch: '#2A4FA8', views: [['Front', P + 'cropped-longsleeve-blue.webp'], ['Back', P + 'cropped-longsleeve-blue-back.webp']] },
    ],
  },
  {
    slug: 'balloon-joggers',
    name: 'Balloon Joggers',
    type: 'Joggers',
    category: 'Bottoms',
    price: 30000,
    was: 35300,
    blurb: 'Relaxed balloon fit, elastic cuffs, matte fabric.',
    description:
      'Relaxed balloon fit with elastic cuffs, matte fabric and a small RCC mark. Cut to move. Quiet branding, loud presence.',
    details: ['Relaxed balloon fit', 'Elastic cuffs', 'Matte fabric', 'Small RCC mark'],
    colors: [
      { name: 'Black', swatch: '#141315', views: [['Front', P + 'joggers-black-front.webp'], ['Back', P + 'joggers-black-back.webp']] },
      { name: 'Cream', swatch: '#E8E2D2', views: [['Front', P + 'joggers-cream-front.webp'], ['Back', P + 'joggers-cream-back.webp']] },
    ],
  },
  {
    slug: 'wide-leg-shorts',
    name: 'Wide-Leg Shorts',
    type: 'Shorts',
    category: 'Bottoms',
    price: 25000,
    was: 29400,
    blurb: 'Knee-length wide leg in a matte nylon-look fabric.',
    description:
      'Wide short legs, knee length, drawcord waist and slant pockets in a matte nylon-look fabric. RCC on the leg and the back pocket.',
    details: [
      'Wide leg, knee length',
      'Drawcord waist, slant pockets',
      'Matte nylon-look fabric',
      'RCC on the leg and back pocket',
    ],
    colors: [
      { name: 'Black / Red', swatch: '#141315', trim: '#B02428', views: [['Front', P + 'shorts-black-red-front.webp'], ['Back', P + 'shorts-black-red-back.webp']] },
      { name: 'Mocha / Tan', swatch: '#463428', trim: '#BE8746', views: [['Front', P + 'shorts-mocha-tan-front.webp'], ['Back', P + 'shorts-mocha-tan-back.webp']] },
      { name: 'Cream / Black', swatch: '#E8E2D2', trim: '#141315', views: [['Front', P + 'shorts-cream-black-front.webp'], ['Back', P + 'shorts-cream-black-back.webp']] },
    ],
  },
  {
    slug: 'armless-top',
    name: 'Armless Top',
    type: 'Armless',
    category: 'Tops',
    price: 20000,
    was: 23500,
    blurb: 'Boxy sleeveless cut with raw-edge armholes.',
    description:
      'Boxy sleeveless cut with raw-edge armholes and an RCC chest logo. One colour, zero noise.',
    details: ['Boxy sleeveless cut', 'Raw-edge armholes', 'RCC chest logo'],
    colors: [{ name: 'Black', swatch: '#141315', views: [['Front', P + 'armless-black.webp'], ['Back', P + 'armless-black-back.webp']] }],
  },
]

export const getProduct = (slug) => products.find((p) => p.slug === slug)

const L = '/assets/lookbook/'
export const lookbook = [
  { src: L + 'ringer-tee-black.jpg', title: 'Contrast Ringer Tee, Black' },
  { src: L + 'ringer-tee-blue.jpg', title: 'Contrast Ringer Tee, Blue' },
  { src: L + 'longsleeve-black.jpg', title: 'Cropped Long Sleeve, Black' },
  { src: L + 'longsleeve-white.jpg', title: 'Cropped Long Sleeve, White' },
  { src: L + 'longsleeve-blue.jpg', title: 'Cropped Long Sleeve, Blue' },
  { src: L + 'joggers-black.jpg', title: 'Balloon Joggers, Black' },
  { src: L + 'joggers-cream.jpg', title: 'Balloon Joggers, Cream' },
  { src: L + 'shorts-black-red.jpg', title: 'Wide-Leg Shorts, Black and Red' },
  { src: L + 'shorts-mocha-tan.jpg', title: 'Wide-Leg Shorts, Mocha and Tan' },
  { src: L + 'shorts-cream-black.jpg', title: 'Wide-Leg Shorts, Cream and Black' },
  { src: L + 'armless-black.jpg', title: 'Armless Top, Black' },
  { src: L + 'labels-set.jpg', title: 'Woven Labels, Hang Tag and Size Tab' },
  { src: L + 'paper-bag-sheet.jpg', title: 'Packaging, Paper Bag' },
  { src: L + 'ziplock-sheet.jpg', title: 'Packaging, Ziplock' },
]
