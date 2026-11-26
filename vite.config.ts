import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // The folder the site is served from: '/' on Netlify, '/<repo>/' on GitHub Pages.
  base: process.env.BASE_PATH || '/',
  plugins: [react()],
})
