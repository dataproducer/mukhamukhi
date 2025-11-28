<script setup lang="ts">
import { computed } from 'vue'
import type { Card } from '@/components/Cards/types'
import type { CardWithIconType } from '@/components/Cards/CardWithIcon.vue'
import { formatValue } from '@/utils/number'

export type GenericCardIcon = CardWithIconType

const props = defineProps<{
  title: string
  value: number | string
  unit?: string
  isLoading: boolean
  size?: 'sm' | 'base'
  icon?: GenericCardIcon
}>()

const card = computed(() => {
  const numericValue = Number(props.value)
  const isNumeric = !isNaN(numericValue)

  const card: Card = {
    title: props.title,
    value: isNumeric ? (formatValue(numericValue, 2) ?? `-`) : props.value,
    unit: props.unit,
  }

  return card
})
</script>
<template>
  <CardWithIcon :isLoading="isLoading" :size="size" :icon="icon">
    <template #title>
      {{ card.title }}
    </template>
    <template #value>{{ card.value }}</template>
    <template #unit>{{ card.unit }}</template>
  </CardWithIcon>
</template>
