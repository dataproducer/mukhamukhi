// unocss.config.ts
import {
  defineConfig,
  presetUno,
  presetIcons,
  presetMini,
  transformerDirectives,
  transformerVariantGroup,
} from 'unocss'

export default defineConfig({
  presets: [
    presetUno(),
    presetMini(),
    presetIcons({
      scale: 1.2,
      extraProperties: {
        display: 'inline-block',
        'vertical-align': 'middle',
      },
    }),
  ],
  include: ['./src/**/*.{vue,js,ts}'],
  transformers: [transformerDirectives(), transformerVariantGroup()],
  theme: {
    // Add your custom theme configurations here
    fontFamily: {
      sans: '"UniNeue", sans-serif',
    },
    colors: {
      warning: 'hsl(var(--warning))',
      'warning-foreground': 'hsl(var(--warning-foreground))',
      'eos-greenery': 'hsl(var(--eos-greenery))',
      'eos-forest': 'hsl(var(--eos-forest))',
      clover: 'hsl(var(--clover))',
      pear: 'hsl(var(--pear))',
      white: 'hsl(var(--white))',
      black: 'hsl(var(--black))',
      midnight: 'hsl(var(--midnight))',
      zinc: 'hsl(var(--zinc))',
      titanium: 'hsl(var(--titanium))',
      mist: 'hsl(var(--mist))',
      primary: 'hsl(var(--clover))',
      'primary-foreground': 'hsl(var(--white))',
      secondary: 'hsl(var(--eos-forest))',
      'secondary-foreground': 'hsl(var(--white))',
      destructive: 'hsl(var(--destructive))',
      'destructive-foreground': 'hsl(var(--white))',
      accent: 'hsl(var(--accent))',
      'accent-foreground': 'hsl(var(--black))',
      border: 'hsl(var(--border))',
      input: 'hsl(var(--input))',
      outline: '#FF0000',
      background: 'hsl(var(--background))',
      foreground: 'hsl(var(--foreground))',
      muted: 'hsl(var(--muted))',
      'muted-foreground': 'hsl(var(--muted-foreground))',
      popover: 'hsl(var(--popover))',
      'popover-foreground': 'hsl(var(--popover-foreground))',
      card: 'hsl(var(--card))',
      'card-foreground': 'hsl(var(--card-foreground))',
    },
    ringWidth: {
      DEFAULT: '1px', // or your preferred width
    },
    ringColor: {
      DEFAULT: '#d1d5db', // a light gray, or any color you want
    },
  },
})
