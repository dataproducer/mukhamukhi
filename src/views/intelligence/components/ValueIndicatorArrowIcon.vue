<script setup lang="ts">
import { computed } from 'vue'

type IndicatorDirection = 'right' | 'up' | 'down'

const props = withDefaults(
  defineProps<{
    direction?: IndicatorDirection
    size?: 'sm' | 'md' | 'lg'
  }>(),
  {
    direction: 'right',
    size: 'md',
  },
)

// const backgroundMap: Record<IndicatorDirection, string> = {
//   right: 'bg-green-100',
//   up: 'bg-red-100',
//   down: 'bg-blue-100',
// }

const iconColorMap: Record<IndicatorDirection, string> = {
  right: 'text-eos-greenery',
  up: 'text-red-600',
  down: 'text-blue-600',
}

const sizeClass = computed(() => {
  if (props.size === 'sm') return 'h-4 w-4'
  if (props.size === 'lg') return 'h-6 w-6'
  return 'h-5 w-5'
})

const iconSizeClass = computed(() => {
  if (props.size === 'sm') return 'h-2.5 w-2.5'
  if (props.size === 'lg') return 'h-3.5 w-3.5'
  return 'h-3 w-3'
})
</script>

<template>
  <span class="inline-flex items-center justify-center rounded-full" :class="[sizeClass]">
    <ArrowIcon
      v-if="direction === 'right'"
      :class="[iconSizeClass, iconColorMap.right, 'rotate-90']"
    />
    <ChevronIcon v-else-if="direction === 'up'" :class="[iconSizeClass, iconColorMap.up]" />
    <ChevronIcon v-else :class="[iconSizeClass, iconColorMap.down, 'rotate-180']" />
  </span>
</template>
