<script setup lang="ts">
import { greenery, forest, pear, clover } from '@/config/colors'

const { series } = withDefaults(defineProps<{ series: number[] }>(), { series: () => [] })
const chartOptions = {
  chart: {
    width: 60,
    type: 'donut',
  },
  dataLabels: {
    enabled: false,
  },
  legend: { show: false },
  colors: [pear, greenery, forest, clover],
  responsive: [],
}
</script>
<template>
  <apexchart
    type="donut"
    :options="chartOptions"
    :series="series"
    height="60"
    width="60"
  ></apexchart>
</template>
