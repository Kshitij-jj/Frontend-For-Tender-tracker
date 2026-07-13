import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    // @solana/web3.js and some deps reference Node's `global` — map it to
    // globalThis so it works in the browser.
    global: 'globalThis',
  },
})
