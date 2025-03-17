<script setup lang="ts">
import { ref } from 'vue'
import { greenery, forest, pear, clover } from '@/config/colors'

import uno from '@/../uno.config'
const colors = (uno as { theme?: { colors: Record<string, string> } }).theme?.colors
const trackColor = colors?.foreground || '#000000'

const series = ref([44, 55, 83])

const chartOptions = ref({
  chart: {
    height: 350,
    type: 'radialBar',
  },
  plotOptions: {
    radialBar: {
      hollow: {
        size: '30%',
      },
      track: {
        background: trackColor,
        strokeWidth: '100%',
      },
      dataLabels: {
        name: {
          show: false,
        },
        value: {
          show: true,
          fontSize: '18px',
          color: '#FFFFFF',
        },
      },
    },
  },
  labels: ['MWh Deployed', 'Energy Discharged', 'Cycles Ran'],
  colors: [forest, pear, clover, greenery],
})
</script>

<template>
  <div>
    <apexchart :options="chartOptions" :series="series" type="radialBar" height="350" />
  </div>
</template>
