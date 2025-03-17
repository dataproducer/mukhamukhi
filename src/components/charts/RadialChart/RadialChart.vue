<script setup lang="ts">
import { computed, ref } from 'vue'
import { greenery, forest, pear, clover } from '@/config/colors'


import { useDarkMode } from '@/composables/useDarkMode'
const { isDark } = useDarkMode()

// import uno from '@/../uno.config'
// const colors = (uno as { theme?: { colors: Record<string, string> } }).theme?.colors
const trackColor = computed(() => (isDark.value ? '#FFFFFF' : '#777777'))


const series = ref([44, 55, 83])

const chartOptions = computed(() => ({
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
        background: trackColor.value,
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
}))
</script>

<template>
  <div>
    <apexchart :options="chartOptions" :series="series" type="radialBar" height="350" />
  </div>
</template>
