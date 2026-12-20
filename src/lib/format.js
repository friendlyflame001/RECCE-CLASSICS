import { CONTACT } from '../data/products.js'

export const naira = (n) => '\u20A6' + Number(n || 0).toLocaleString('en-US')

export const waLink = (text, number = CONTACT.whatsappNumber) =>
  `https://wa.me/${number}` + (text ? `?text=${encodeURIComponent(text)}` : '')

/* Message the customer sends after paying by transfer. */
export const paidMessage = (order) =>
  [
    `Hi RECCE CLASSICS, I have paid for order ${order.ref}.`,
    `Amount: ${naira(order.total)}`,
    '',
    'Sending my payment receipt now.',
  ].join('\n')

export const NIGERIAN_STATES = [
  'Abia','Adamawa','Akwa Ibom','Anambra','Bauchi','Bayelsa','Benue','Borno','Cross River','Delta','Ebonyi','Edo','Ekiti','Enugu','FCT Abuja','Gombe','Imo','Jigawa','Kaduna','Kano','Katsina','Kebbi','Kogi','Kwara','Lagos','Nasarawa','Niger','Ogun','Ondo','Osun','Oyo','Plateau','Rivers','Sokoto','Taraba','Yobe','Zamfara',
]
