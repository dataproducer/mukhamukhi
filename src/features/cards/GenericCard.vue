<script setup lang="ts">
import { computed } from 'vue'
import type { Card } from '@/components/Cards/types'
import { formatValue } from '@/utils/number'

const props = defineProps<{
  title: string
  value: number | string
  unit?: string
  isLoading: boolean
  size?: 'sm' | 'base'
}>()

const card = computed(() => {
  const card: Card = {
    title: props.title,
    value: isNaN(props.value as number)
      ? props.value
      : formatValue((props?.value as number) ?? 0, 2) ?? `-`,
    unit: props.unit,
  }

  return card
})
</script>
<template>
  <Card :isLoading="isLoading" :size="size">
    <template #title>
      <CardTitle>
        {{ card.title }}
      </CardTitle>
    </template>
    <template #value>
      <CardValue>
        <span>{{ card.value }}</span>

        <template v-if="card.unit" #unit> {{ card.unit }} </template>
      </CardValue>
    </template>
  </Card>
</template>
