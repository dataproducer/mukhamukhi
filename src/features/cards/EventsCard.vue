<script setup lang="ts">
import { computed } from 'vue'
import type { Card } from '@/components/ValueCard/types'
import { makeLabel } from '@/components/ValueCard'

const props = defineProps<{
  events?: number
  faults?: number
  warnings?: number
  isLoading: boolean
  size?: 'sm' | 'base'
}>()

const card = computed(() => {
  const card: Card = {
    title: 'Events',
    value: props.events,
    stats: [
      {
        label: makeLabel(props.faults, ' faults', props.isLoading),
        bulletClass: 'bg-red-300 h-4',
      },
      {
        label: makeLabel(props.warnings, ' warnings', props.isLoading),
        bulletClass: 'bg-yellow-300 h-4',
      },
    ],
  }

  return card
})
</script>
<template>
  <ValueCard :card="card" :isLoading="isLoading" :size="size" />
</template>
