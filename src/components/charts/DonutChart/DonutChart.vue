<script setup lang="ts">
//import ApexCharts from 'apexcharts'

import { greenery, forest, pear, clover } from '@/config/colors'
//import { onMounted } from 'vue'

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

// const options = {
//   chart: {
//     width: '150px',
//     type: 'line',
//   },
//   series: [
//     {
//       name: 'sales',
//       data: [30, 40, 35, 50, 49, 60, 70, 91, 125],
//     },
//   ],
//   xaxis: {
//     categories: [1991, 1992, 1993, 1994, 1995, 1996, 1997, 1998, 1999],
//   },
// }

// onMounted(() => {
//   const chart = new ApexCharts(document.querySelector('#chart'), options)
//   chart.render()
// })
</script>
<template>
  <!-- <div class="w-full">
    <div id="chart"></div>
  </div> -->
  <apexchart type="donut" :options="chartOptions" :series="series" width="50%"></apexchart>
</template>
