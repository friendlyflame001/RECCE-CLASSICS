// Storage adapter.
//  - Production: Upstash Redis over REST (Vercel Marketplace "Upstash for Redis"
//    injects KV_REST_API_URL / KV_REST_API_TOKEN, or UPSTASH_REDIS_REST_*).
//  - No Redis configured: a JSON file (.data/db.json locally, /tmp on Vercel).
//    The /tmp file is NOT durable on Vercel, the admin shows a warning.
import fs from 'node:fs'
import path from 'node:path'

const cfg = () => ({
  url: process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN,
})

export const isDurable = () => {
  const { url, token } = cfg()
  return Boolean(url && token)
}

/* ---------------- redis ---------------- */
async function cmd(args) {
  const { url, token } = cfg()
  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok || json.error) throw new Error(json.error || `Redis request failed (${res.status})`)
  return json.result
}

const redis = {
  async get(key) {
    const v = await cmd(['GET', key])
    return v ? JSON.parse(v) : null
  },
  async set(key, val) {
    await cmd(['SET', key, JSON.stringify(val)])
  },
  async hgetall(key) {
    const flat = (await cmd(['HGETALL', key])) || []
    const out = {}
    for (let i = 0; i < flat.length; i += 2) out[flat[i]] = JSON.parse(flat[i + 1])
    return out
  },
  async hget(key, field) {
    const v = await cmd(['HGET', key, field])
    return v ? JSON.parse(v) : null
  },
  async hset(key, field, val) {
    await cmd(['HSET', key, field, JSON.stringify(val)])
  },
  async hdel(key, field) {
    await cmd(['HDEL', key, field])
  },
}

/* ---------------- file ---------------- */
const FILE = process.env.VERCEL
  ? '/tmp/recce-db.json'
  : path.join(process.cwd(), '.data', 'db.json')

function readFile() {
  try {
    return JSON.parse(fs.readFileSync(FILE, 'utf8'))
  } catch {
    return { kv: {}, hash: {} }
  }
}
function writeFile(db) {
  fs.mkdirSync(path.dirname(FILE), { recursive: true })
  fs.writeFileSync(FILE, JSON.stringify(db, null, 2))
}

const file = {
  async get(key) {
    return readFile().kv[key] ?? null
  },
  async set(key, val) {
    const db = readFile()
    db.kv[key] = val
    writeFile(db)
  },
  async hgetall(key) {
    return readFile().hash[key] || {}
  },
  async hget(key, field) {
    return (readFile().hash[key] || {})[field] ?? null
  },
  async hset(key, field, val) {
    const db = readFile()
    ;(db.hash[key] ||= {})[field] = val
    writeFile(db)
  },
  async hdel(key, field) {
    const db = readFile()
    if (db.hash[key]) delete db.hash[key][field]
    writeFile(db)
  },
}

export const store = new Proxy(
  {},
  { get: (_, name) => (isDurable() ? redis : file)[name] }
)
