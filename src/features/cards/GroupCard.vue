<script setup lang="ts">
import { computed } from 'vue'
import type { Card } from '@/components/ValueCard/types'

const props = defineProps<{
  child_group_name?: string
  child_count?: number
  isLoading?: boolean
  size?: 'sm' | 'base'
}>()
const card = computed(
  (): Card => ({
    title: props.child_group_name ?? '',
    value: props.child_count ?? 0,
  }),
)
</script>
<template>
  <ValueCard :card="card" :isLoading="isLoading" :size="size" />
</template>
