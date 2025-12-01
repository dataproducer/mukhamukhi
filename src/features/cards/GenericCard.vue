<script setup lang="ts">
import { computed } from 'vue'
import type { Card } from '@/components/Cards/types'
import type { CardWithIconType } from '@/components/Cards/CardWithIcon.vue'
import { formatValue } from '@/utils/number'

export type GenericCardIcon = CardWithIconType

const props = defineProps<{
  title: string
  value?: number | string
  unit?: string
  isLoading: boolean
  size?: 'sm' | 'base'
  icon?: GenericCardIcon
}>()

const card = computed(() => {
  const numericValue = Number(props.value)
  const hasValue = props.value !== undefined && props.value !== null
  const isNumeric = Number.isFinite(numericValue)

  const card: Card = {
    title: props.title,
    value: isNumeric && hasValue ? formatValue(numericValue, 2) ?? `-` : props.value ?? '-',
    unit: props.unit,
  }

  return card
})
</script>
<template>
  <CardWithIcon :isLoading="isLoading" :size="size" :icon="icon">
    <template #title>
      <slot name="title">
        {{ card.title }}
      </slot>
    </template>
    <template #value>
      <slot name="value">
        {{ card.value }}
      </slot>
    </template>
    <template #unit>
      <slot name="unit">
        {{ card.unit }}
      </slot>
    </template>
  </CardWithIcon>
</template>
