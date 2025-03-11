<script setup lang="ts">
import { computed } from 'vue'

import { useLoadingState } from '@/composables/useLoadingState'

const isLoading = useLoadingState()

const props = withDefaults(
  defineProps<{
    dir?: 'up' | 'down' | 'in' | 'out' | 'none'
    color?: string
    size?: string
  }>(),
  { dir: 'none', color: 'clover', size: 'h-4' },
)

// warning: 'hsl(var(--warning))',
//       'warning-foreground': 'hsl(var(--warning-foreground))',
//       'eos-greenery': 'hsl(var(--eos-greenery))',
//       'eos-forest': 'hsl(var(--eos-forest))',
//       clover: 'hsl(var(--clover))',
//       pear: 'hsl(var(--pear))',
//       white: 'hsl(var(--white))',
//       black: 'hsl(var(--black))',
//       midnight: 'hsl(var(--midnight))',
//       zinc: 'hsl(var(--zinc))',
//       titanium: 'hsl(var(--titanium))',
//       mist: 'hsl(var(--mist))',
//       primary: 'hsl(var(--clover))',
//       'primary-foreground': 'hsl(var(--white))',
//       secondary: 'hsl(var(--eos-forest))',
//       'secondary-foreground': 'hsl(var(--white))',
//       destructive: 'hsl(var(--destructive))',
//       'destructive-foreground': 'hsl(var(--white))',
//       accent: 'hsl(var(--accent))',
//       'accent-foreground': 'hsl(var(--black))',
//       border: 'hsl(var(--border))',
//       input: 'hsl(var(--input))',

const icon = computed(() => {
  if (props.dir === 'none') return ''
  return props.dir === 'up' || props.dir === 'down' ? 'chevron' : 'arrow'
})
const transform = computed(() => {
  if (props.dir === 'up') return 'rotate-0'
  if (props.dir === 'down') return 'rotate-180'
  if (props.dir === 'in') return '-rotate-90'
  if (props.dir === 'out') return 'rotate-90'
  return ''
})
</script>
<template>
  <!-- <transition name="fade" mode="out-in"> -->
  <span
    class="border-box skeleton aspect-square h-4 flex rounded-full p-[2px]"
    :class="[size]"
    v-if="isLoading"
    >&nbsp;</span
  >
  <span
    class="border-box aspect-square flex items-center justify-center rounded-full p-[2px]"
    :class="[size, color]"
    v-else
  >
    <slot
      ><Icon
        v-if="icon"
        :name="icon"
        class="h-full w-full transform text-titanium transition-all transition-duration-300"
        :class="[transform]"
    /></slot>
  </span>
  <!-- </transition> -->
</template>
