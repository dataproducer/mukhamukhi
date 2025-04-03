import { fileURLToPath, URL } from 'node:url'
import { execSync } from 'node:child_process'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import UnoCSS from 'unocss/vite'
import Components from 'unplugin-vue-components/vite'

function getCommitHash(): string {
  return execSync('git rev-parse --short HEAD').toString().trim()
}

function getCommitDate(): string {
  return execSync('git show -s --format=%ci HEAD').toString().trim()
}

function getGitVersion(): string {
  try {
    return execSync('git describe --tags --abbrev=0').toString().trim()
  } catch {
    return getCommitHash()
  }
}

export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
    UnoCSS(),
    Components({
      dirs: ['src/components', 'src/components/ui'], // Automatically import components from the components folder
      extensions: ['vue'],
      deep: true,
      dts: 'src/components.d.ts', // Generate TypeScript declaration file
    }),
  ],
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
  define: {
    __APP_VERSION__: JSON.stringify(getGitVersion()),
    __COMMIT_HASH__: JSON.stringify(getCommitHash()),
    __COMMIT_DATE__: JSON.stringify(getCommitDate()),
  },
})
