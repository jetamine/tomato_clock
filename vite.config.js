import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  base: process.env.NODE_ENV === 'production' ? '/tomato_clock/' : '/',
  plugins: [vue()],
  server: {
    host: '0.0.0.0',
    port: 5173
  }
})
