import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://data.cms.gov',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '/provider-data/api/1/datastore/query')
      }
    }
  }
})
