import { fileURLToPath, URL } from 'node:url'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import tailwindcss from '@tailwindcss/vite'
import Components from 'unplugin-vue-components/vite'

const metaFilePath = fileURLToPath(new URL('./public/meta.json', import.meta.url))
const appVersion = Date.now().toString()

const writeMetaFile = (version: string) => {
  mkdirSync(dirname(metaFilePath), { recursive: true })
  writeFileSync(metaFilePath, `{ "version": "${version}" }\n`, { encoding: 'utf-8' })
}

const versionMetaPlugin = (): Plugin => ({
  name: 'version-meta-plugin',
  buildStart() {
    writeMetaFile(appVersion)
  },
  configureServer() {
    writeMetaFile(appVersion)
  },
})

export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
    tailwindcss(),
    Components({
      dirs: ['src/components', 'src/components/ui'], // Automatically import components from the components folder
      extensions: ['vue'],
      deep: true,
      dts: 'src/components.d.ts', // Generate TypeScript declaration file
    }),
    versionMetaPlugin(),
  ],
  define: {
    __APP_VERSION__: JSON.stringify(appVersion),
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)), // Alias for src folder
    },
  },
  server: {
    watch: {
      usePolling: true,
    },
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:3000', // Database server
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''), // Remove `/api` prefix
      },
    },
  },
})
