// uno.config.ts
import { defineConfig, presetUno, presetIcons, presetAttributify } from 'unocss'

export default defineConfig({
  presets: [
    presetUno(), // Default preset with utility-first classes
    presetIcons(), // For icon utilities
    presetAttributify(), // Enables attribute mode for utilities
  ],
})
