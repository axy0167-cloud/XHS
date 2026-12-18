import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// Inline CSS and JS into dist/index.html so mobile 5G loads in 1 single HTTP request.
function inlineSingleFile(): Plugin {
  return {
    name: 'inline-single-file',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const htmlAsset = bundle['index.html']
      if (!htmlAsset || htmlAsset.type !== 'asset' || typeof htmlAsset.source !== 'string') return

      let html = htmlAsset.source
      for (const [fileName, item] of Object.entries(bundle)) {
        if (item.type === 'asset' && fileName.endsWith('.css') && typeof item.source === 'string') {
          const safeCss = item.source.replace(/<\/style>/gi, '<\\/style>')
          html = html.replace(
            new RegExp(`<link[^>]+href=["'][^"']*${fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["'][^>]*>`, 'i'),
            () => `<style>${safeCss}</style>`,
          )
          delete bundle[fileName]
        }
      }
      for (const [fileName, item] of Object.entries(bundle)) {
        if (item.type === 'chunk' && item.isEntry) {
          const safeJs = item.code.replace(/<\/script>/gi, '<\\/script>')
          html = html.replace(
            new RegExp(`<script[^>]+src=["'][^"']*${fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["'][^>]*>\\s*</script>\\s*`, 'i'),
            '',
          )
          html = html.replace(/<\/body>/i, () => `    <script>${safeJs}</script>\n  </body>`)
          delete bundle[fileName]
        }
      }
      htmlAsset.source = html
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [react(), inlineSingleFile()],
  build: {
    target: ['es2020', 'safari14', 'ios14'],
    modulePreload: false,
    cssCodeSplit: false,
    assetsInlineLimit: 100000000,
    rollupOptions: {
      output: {
        format: 'iife',
        inlineDynamicImports: true,
      },
    },
  },
  resolve: {
    alias: {
      '@data': fileURLToPath(new URL('./data', import.meta.url)),
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
