import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages（プロジェクトページ）では /hakone-ekiden/ 配下で配信される
const REPO_NAME = 'hakone-ekiden'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  base: mode === 'production' ? `/${REPO_NAME}/` : '/',
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5300,
    strictPort: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 5300,
    strictPort: true,
  },
}))
