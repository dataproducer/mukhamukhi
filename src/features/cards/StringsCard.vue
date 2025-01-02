<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  strings?: number
  active?: number
  inactive?: number
  isLoading: boolean
  size?: 'sm' | 'base'
}>()
const card = computed(() => ({
  title: 'Strings',
  value: props.strings,
  stats: [
    { label: props.active + ' active strings', bulletClass: 'bg-green-100 h-4' },
    { label: props.inactive + ' inactive strings', bulletClass: 'bg-yellow-100 h-4' },
  ],
}))
</script>
<template>
  <ValueCard :card="card" :isLoading="isLoading" :size="size" />
</template>
