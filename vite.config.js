import { defineConfig } from 'vite'

export default defineConfig({
  server: {
    host: '127.0.0.1',  // 强制用 IPv4
    port: 5173,
  }
})