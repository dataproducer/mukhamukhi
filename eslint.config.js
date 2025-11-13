import pluginVue from 'eslint-plugin-vue'
import vueTsEslintConfig from '@vue/eslint-config-typescript'
// import pluginVitest from '@vitest/eslint-plugin'
// import pluginPlaywright from 'eslint-plugin-playwright'
import skipFormatting from '@vue/eslint-config-prettier/skip-formatting'
// Note: eslint-plugin-tailwindcss doesn't support Tailwind 4 yet
// import tailwindcss from 'eslint-plugin-tailwindcss'

export default [
  {
    name: 'app/files-to-lint',
    files: ['**/*.{ts,mts,tsx,vue}'],
  },

  {
    name: 'app/files-to-ignore',
    ignores: ['**/dist/**', '**/dist-ssr/**', '**/coverage/**'],
  },

  ...pluginVue.configs['flat/essential'],
  ...vueTsEslintConfig(),

  // {
  //   ...pluginVitest.configs.recommended,
  //   files: ['src/**/__tests__/*'],
  // },

  // {
  //   ...pluginPlaywright.configs['flat/recommended'],
  //   files: ['e2e/**/*.{test,spec}.{js,ts,jsx,tsx}'],
  // },

  skipFormatting,
  // Note: Tailwind ESLint plugin disabled - doesn't support Tailwind 4 yet
  // Will re-enable when eslint-plugin-tailwindcss adds Tailwind 4 support
  // ...tailwindcss.configs['flat/recommended'],
  {
    name: 'app/custom-rules',
    rules: {
      // Enforce <script> above <template>
      'vue/component-tags-order': [
        'error',
        {
          order: ['script', 'template', 'style'],
        },
      ],

      // Allow single-line elements without forced newlines
      'vue/singleline-html-element-content-newline': 'off',

      // Disable multi-word component name enforcement
      'vue/multi-word-component-names': 'off',

      // Warn about unused variables
      // '@typescript-eslint/no-unused-vars': ['warn'],

      // Warn about console and debugger usage
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'no-debugger': 'warn',

      // Tailwind rules disabled until plugin supports Tailwind 4
      // 'tailwindcss/classnames-order': 'warn',
      // 'tailwindcss/no-custom-classname': 'off',
    },
    // settings: {
    //   tailwindcss: {
    //     callees: ['cn', 'classnames', 'clsx', 'cva'],
    //   },
    // },
  },
]
