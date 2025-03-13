<script setup lang="ts">
import { formatValue } from '@/utils/number'

const props = defineProps<{
  average?: number
  min?: number
  max?: number
  title?: string
  unit?: string
  isLoading: boolean
  color?: string
  size?: 'sm' | 'base'
}>()
</script>
<template>
  <Card :isLoading="isLoading">
    <template #title>
      <CardTitle> {{ props.title || 'SoC' }} </CardTitle>
    </template>
    <template #value>
      <CardValue :color="color">
        <template #default> {{ formatValue(props.average || 0, 2) }} </template>
        <template #unit> {{ props.unit || 'MWh' }} </template>
      </CardValue>
    </template>
    <template #stats>
      <OverlayCardStat>
        <template #bullet><CardBullet color="bg-clover" /></template>
        <template #default>{{ formatValue(props.min || 0, 2) }} % min</template>
      </OverlayCardStat>
      <OverlayCardStat>
        <template #bullet><CardBullet color="bg-pear" /></template>
        <template #default>{{ formatValue(props.max || 0, 2) }} % max</template>
      </OverlayCardStat>
    </template>
  </Card>
</template>
