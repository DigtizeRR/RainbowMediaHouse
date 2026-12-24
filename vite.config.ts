import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const site = { outDir: 'build/client', rolldownOptions: { input: { index: 'index.html', admin: 'admin/index.html' } as Record<string, string> } }
const server = { outDir: 'build/server', rolldownOptions: { input: { main: 'server/main.ts', export: 'server/export.ts' } as Record<string, string> } }

// https://vite.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  publicDir: isSsrBuild ? false : 'public',
  build: isSsrBuild ? server : site,
  // The server bundle runs without node_modules.
  ssr: { noExternal: isSsrBuild ? true : undefined },
}))
