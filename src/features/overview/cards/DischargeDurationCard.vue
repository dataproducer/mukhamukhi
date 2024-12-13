<script setup lang="ts">
import { computed } from 'vue'
import useDischargeDurationCard from './useDischargeDurationCard'
import DischargeDurationChart from './DischargeDurationChart.vue'
import { formatValue } from '@/utils/number'

const { data, isLoading, error } = useDischargeDurationCard()

const { period = 'day' } = defineProps<{ period?: 'day' | 'week' | 'month' }>()
const card = computed(() => ({
  title: 'Average Discharge Duration',
  value: formatValue(data?.value?.avg_discharge_duration || 0, 2),
  unit: 'Hours',
  graph: '/dummy/pie.png',
  stats: {},
}))
const series = computed(() => [
  data?.value?.percent_less_than_4 || 0,
  data?.value?.percent_between_4_and_6 || 0,
  data?.value?.percent_between_6_and_10 || 0,
  data?.value?.percent_greater_than_10 || 0,
])
</script>
<template>
  <ValueCard :card="card" :period="period" :isLoading="isLoading" v-if="!error">
    <template #graph>
      <DischargeDurationChart :series="series" class="h-10" />
    </template>
    <template #stats>
      <ValueCardStat class="mt-2">
        <template #bullet><ValueCardBullet class="h-4 bg-eos-greenery" dir="none" /></template>
        {{ data?.percent_between_4_and_6 }}% 4-6 hours
      </ValueCardStat>
      <ValueCardStat class="mt-2"
        ><template #bullet><ValueCardBullet class="h-4 bg-clover" dir="none" /></template>
        {{ data?.percent_between_6_and_10 }}% 6-10 hours
      </ValueCardStat>
      <ValueCardStat class="mt-2"
        ><template #bullet><ValueCardBullet class="h-4 bg-eos-forest" dir="none" /></template>
        {{ data?.percent_greater_than_10 }}% greater than 10 hours
      </ValueCardStat>
    </template>
  </ValueCard>
</template>
