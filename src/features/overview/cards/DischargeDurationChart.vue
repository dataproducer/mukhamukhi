<script setup lang="ts">
import { greenery, forest, pear, clover } from '@/config/colors'

const props = defineProps<{ series?: number[]; colors?: string[] }>()

const chartOptions = {
  chart: {
    width: 60,
    type: 'donut',
  },
  dataLabels: {
    enabled: false,
  },
  legend: { show: false },
  colors: props.colors ?? [pear, greenery, forest, clover],
  responsive: [],
}
</script>
<template>
  <div v-if="series">
    <apexchart type="donut" :options="chartOptions" :series="series" width="60"></apexchart>
  </div>
</template>
