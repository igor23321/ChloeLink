import { defineConfig } from 'vite'
import { resolve } from 'node:path'
export default defineConfig({
  base: './',
  publicDir: false,
  server: { host: '0.0.0.0', allowedHosts: ['terminal.local'] },
  plugins: [
    {
      name: 'chloe-entry',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.url === '/' || req.url.startsWith('/?')) req.url = '/app.html' + req.url.slice(1)
          next()
        })
      },
    },
  ],
  build: {
    assetsDir: '',
    assetsInlineLimit: 1000,
    rollupOptions: {
      input: resolve('app.html'),
      output: {
        assetFileNames: (asset) =>
          asset.names[0].endsWith('.css') ? 'chloe-[hash].css' : '[name][extname]',
        entryFileNames: 'chloe-[hash].js',
      },
    },
  },
})
