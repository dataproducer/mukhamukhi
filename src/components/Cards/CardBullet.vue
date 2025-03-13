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
  <transition name="fade" mode="out-in">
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
      <slot>
        <Icon
          v-if="icon"
          :name="icon"
          class="h-full w-full transform text-titanium transition-all transition-duration-300"
          :class="[transform]"
        />
      </slot>
    </span>
  </transition>
</template>
