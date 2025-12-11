<script setup lang="ts">
import { formatValue } from '@/utils/number'
import { computed } from 'vue'

const props = defineProps<{
  average?: number
  min?: number
  minLink?: string
  max?: number
  maxLink: string
  title?: string
  unit?: string
  isLoading: boolean
  color?: string
  size?: 'sm' | 'base'
}>()

const unit = computed(() => props.unit ?? 'ºC')
</script>
<template>
  <Card :isLoading="isLoading">
    <template #title>
      <div class="flex items-center gap-2">
        <div class="text-lg font-bold">{{ props.title || 'Temperature' }}</div>
        <UiTooltip
          tooltip-text="Based on the latest temperature sensor reading available"
          class="max-w-[300px]"
        >
          <InfoIcon class="h-5 w-5" />
        </UiTooltip>
      </div>
    </template>
    <template #value>
      <CardValue :color="color">
        <template #default> {{ formatValue(props.average || 0, 2) }} </template>
        <template #unit> {{ unit }} </template>
      </CardValue>
    </template>
    <template #stats>
      <CardStat v-if="props.min">
        <template #bullet><CardBullet color="bg-clover" /></template>
        <template #default>
          <router-link :to="{ path: maxLink ?? '#', query: $route.query }">
            {{ formatValue(props.min || 0, 2) }} {{ unit }} min
          </router-link>
        </template>
      </CardStat>
      <CardStat v-if="props.max">
        <template #bullet><CardBullet color="bg-pear" /></template>
        <template #default>
          <router-link :to="{ path: maxLink ?? '#', query: $route.query }">
            {{ formatValue(props.max || 0, 2) }} {{ unit }} max
          </router-link>
        </template>
      </CardStat>
    </template>
  </Card>
</template>
