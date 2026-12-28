import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// Runs the files in /api during `npm run dev`. On Vercel they run as functions.
const localApi = () => ({
  name: 'local-api',
  configureServer(server) {
    server.middlewares.use('/api', async (req, res, next) => {
      const name = req.url.split('?')[0].slice(1)
      if (!/^[a-z-]+$/.test(name)) return next()
      res.status = (code) => ((res.statusCode = code), res)
      res.json = (data) => {
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify(data))
      }
      try {
        let raw = ''
        for await (const chunk of req) raw += chunk
        req.body = raw ? JSON.parse(raw) : {}
        const mod = await server.ssrLoadModule(`/api/${name}.js`)
        await mod.default(req, res)
      } catch (err) {
        res.status(500).json({ error: err.message })
      }
    })
  },
})

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''))
  return { plugins: [react(), localApi()] }
})
