<script setup lang="ts">
import { greenery, forest, pear, clover } from '@/config/colors'

const props = defineProps<{ series?: number[]; colors?: string[]; labels?: string[] }>()

const chartOptions = {
  chart: {
    width: 60,
    type: 'donut',
  },
  labels: props.labels ?? [],
  dataLabels: {
    enabled: false,
  },
  legend: { show: false },
  colors: props.colors ?? [pear, greenery, clover, forest],
  responsive: [],
  plotOptions: {
    pie: {
      donut: {
        size: '60%',
      },
    },
  },
}
</script>
<template>
  <apexchart
    type="donut"
    :options="chartOptions"
    :series="series"
    width="100%"
    height="100%"
  ></apexchart>
</template>
