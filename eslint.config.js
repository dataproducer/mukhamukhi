import pluginVue from 'eslint-plugin-vue'
import vueTsEslintConfig from '@vue/eslint-config-typescript'
// import pluginVitest from '@vitest/eslint-plugin'
// import pluginPlaywright from 'eslint-plugin-playwright'
import skipFormatting from '@vue/eslint-config-prettier/skip-formatting'
import unocss from '@unocss/eslint-config/flat'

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
  unocss,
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

      // Enforce consistent HTML indentation
      'vue/html-indent': ['error', 2],

      // Limit attributes per line for readability
      'vue/max-attributes-per-line': [
        'error',
        {
          singleline: 3,
          multiline: {
            max: 1,
          },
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

      'unocss/order': 'warn',
      // 'tailwindcss/classnames-order': 'warn',
    },
    // settings: {
    //   tailwindcss: {
    //     callees: ['cn', 'classnames', 'clsx', 'cva'],
    //   },
    // },
  },
]
