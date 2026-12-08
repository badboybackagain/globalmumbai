import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin, type PreviewServer, type ViteDevServer } from 'vite'
import { handleLeadsApi } from './server/leads.mjs'

// Serves /api/leads from the dev and preview servers, so `npm run dev` needs no extra process.
const leadsApi = (): Plugin => {
  const mount = (server: ViteDevServer | PreviewServer) => {
    server.middlewares.use(async (req, res, next) => {
      if (!(await handleLeadsApi(req, res))) next()
    })
  }
  return { name: 'leads-api', configureServer: mount, configurePreviewServer: mount }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Make non-VITE_ vars (SUBMISSIONS_PASSWORD) from .env visible to the leads API.
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''))
  return { plugins: [react(), leadsApi()] }
})
