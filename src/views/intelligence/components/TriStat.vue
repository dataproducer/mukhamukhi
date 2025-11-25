<script setup lang="ts">
import ValueIndicatorArrowIcon from './ValueIndicatorArrowIcon.vue'
import { formatValue } from '@/utils/number'

defineProps<{
  min: number | string | null
  avg: number | string | null
  max: number | string | null
}>()

const displayValue = (value: number | string | null) => {
  if (typeof value === 'number') {
    return formatValue(value, 2)
  }

  return value
}
</script>

<template>
  <div class="flex flex-col gap-1 text-sm">
    <div class="flex items-center gap-2" v-if="avg != null">
      <ValueIndicatorArrowIcon direction="right" />
      <span>{{ displayValue(avg) }}</span>
    </div>
    <div class="flex items-center gap-2" v-if="max != null">
      <ValueIndicatorArrowIcon direction="up" />
      <span>{{ displayValue(max) }}</span>
    </div>
    <div class="flex items-center gap-2" v-if="min != null">
      <ValueIndicatorArrowIcon direction="down" />
      <span>{{ displayValue(min) }}</span>
    </div>
  </div>
</template>
