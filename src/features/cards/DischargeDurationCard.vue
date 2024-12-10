<script setup lang="ts">
import { computed } from 'vue'
import useDischargeDurationCard from './useDischargeDurationCard'
import DischargeDurationChart from './DischargeDurationChart.vue'

const { data, isLoading, error } = useDischargeDurationCard()

const { period } = withDefaults(defineProps<{ period?: 'day' | 'week' | 'month' }>(), {
  period: 'day',
})
const card = computed(() => ({
  title: 'Average Discharge Duration',
  value: data?.value?.avg_run_time,
  unit: 'Hours',
  graph: '/dummy/pie.png',
  stats: {},
}))
const series = computed(() => [
  data?.value?.percent_less_than_4,
  data?.value?.percent_between_4_and_6,
  data?.value?.percent_between_6_and_10,
  data?.value?.percent_greater_than_10,
])
</script>
<template>
  <ValueCard :card="card" :period="period" :isLoading="isLoading" v-if="!error">
    <template #graph>
      <DischargeDurationChart :series="series" />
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
