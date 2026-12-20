import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/* Serve the same /api handler that Vercel runs, inside the dev server. */
function api(mode) {
  return {
    name: 'recce-api',
    configureServer(server) {
      Object.assign(process.env, { ...loadEnv(mode, process.cwd(), ''), ...process.env })
      server.middlewares.use(async (req, res, next) => {
        if (!req.url.startsWith('/api')) return next()
        const mod = await server.ssrLoadModule('/server/handler.js')
        return mod.default(req, res)
      })
    },
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), api(mode)],
  server: { host: true, port: 5173, allowedHosts: true },
}))
