<script setup lang="ts">
import type { Card } from '@/components/Cards/types'

const { child_group_name, child_count, stat_text, isLoading, size } = defineProps<{
  child_group_name?: string
  child_count?: number
  stat_text?: string
  isLoading?: boolean
  size?: 'sm' | 'base'
}>()
</script>
<template>
  <Card :isLoading="isLoading" :size="size">
    <template #title>
      <CardTitle>
        {{ child_group_name }}
      </CardTitle>
    </template>
    <template #value>
      <CardValue>
        <template #default> {{ child_count }} </template>
      </CardValue>
    </template>
    <template #stats v-if="stat_text">
      <OverlayCardStat>
        <template #bullet><CardBullet color="bg-eos-forest" /></template>
        <template #default>{{ stat_text }}</template>
      </OverlayCardStat>
    </template>
  </Card>
</template>
