// Opening stock for Drop 001. Lives on the server only: the storefront bundle
// never contains stock counts, it only learns whether a size is available.
export const SEED_STOCK = {
  'balloon-joggers': {
    Black: { S: 0, M: 2, L: 2, XL: 1, XXL: 0 },
    Cream: { S: 0, M: 2, L: 1, XL: 1, XXL: 1 },
  },
  'contrast-ringer-tee': {
    'Black / White trim': { S: 0, M: 2, L: 2, XL: 1, XXL: 0 },
    'Blue / White trim': { S: 0, M: 2, L: 1, XL: 1, XXL: 1 },
  },
  'cropped-long-sleeve': {
    Black: { S: 0, M: 2, L: 1, XL: 1, XXL: 0 },
    White: { S: 0, M: 1, L: 1, XL: 1, XXL: 0 },
    Blue: { S: 0, M: 1, L: 1, XL: 0, XXL: 1 },
  },
  'wide-leg-shorts': {
    'Black / Red': { S: 0, M: 2, L: 1, XL: 1, XXL: 0 },
    'Mocha / Tan': { S: 0, M: 1, L: 1, XL: 1, XXL: 0 },
    'Cream / Black': { S: 0, M: 1, L: 1, XL: 0, XXL: 1 },
  },
  'armless-top': {
    Black: { S: 0, M: 3, L: 3, XL: 2, XXL: 2 },
  },
}

export const DEFAULT_SETTINGS = {
  storeOpen: true,
  announcementOn: true,
  announcement: 'Drop 001 is live / 15% off every piece',
  whatsappNumber: '2347066226234',
  deliveryFee: 0,
  deliveryNote: '',
  bank: { bankName: 'Kuda Bank', accountName: 'Fashakin Sherif', accountNumber: '2078839308', note: '' },
}
