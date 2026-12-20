import { products as catalogue } from '../data/products.js'

export const TOKEN = 'rcc_admin_token'

export async function adminApi(path, { method = 'GET', body } = {}) {
  const token = localStorage.getItem(TOKEN)
  const res = await fetch(`/api/admin/${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`)
    err.status = res.status
    throw err
  }
  return data
}


export const thumb = (slug) => catalogue.find((p) => p.slug === slug)?.colors[0].views[0][1]
