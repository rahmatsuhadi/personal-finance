import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(),
  VitePWA({
  
    registerType: 'autoUpdate', // Otomatis update aplikasi jika ada kode baru
    injectRegister: 'auto',
    workbox: {
      clientsClaim: true,
      globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
      skipWaiting: true
    },
    devOptions: {
      enabled: true
    },
    includeAssets: ['favicon.ico', 'favicon.svg', 'apple-touch-icon.png', 'logo.svg', 'logo.png'],
    manifest: {
      name: 'Kanti Arta',
      short_name: 'Kanti Arta',
      description: 'Finance App dengan Penyimpanan Lokal',
      theme_color: '#1B2B24',     // Swiss Hybrid v3 Deep Forest hero
      background_color: '#EAE8DF', // Swiss Hybrid v3 canvas
      display: 'standalone',
      orientation: 'portrait',
      icons: [
        {
          src: 'pwa-192x192.png',
          sizes: '192x192',
          type: 'image/png',
          purpose: 'any'
        },
        {
          src: 'pwa-512x512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'any'
        },
        {
          src: 'pwa-maskable-512x512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable'
        }
      ]
    }
  })

  ],
  server: {
    allowedHosts: ['local.mattz.my.id'],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
})
