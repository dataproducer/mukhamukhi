<script setup lang="ts">
import { computed } from 'vue'
import { useDarkMode } from '@/composables/useDarkMode'
const { isDark } = useDarkMode()

const labelColor = computed(() => (isDark.value ? '#FFFFFF' : '#000000'))

import uno from '@/../uno.config'
const colors = (uno as { theme?: { colors: Record<string, string> } }).theme?.colors
const labelColor = colors?.foreground || '#000000'

const props = defineProps<{
  series: { name: string; data: number[] }[]
  categories: string[]
}>()

const chartOptions = computed(() => ({
  chart: {
    type: 'bar',
    height: 440,
    stacked: true,
    toolbar: { show: false },
    margin: { top: 0, bottom: 0 },
  },
  legend: { show: false },
  colors: ['#009A43', '#CDDE00'],
  fill: {
    type: 'pattern',
    opacity: 1,
    pattern: {
      style: 'verticalLines', // string or array of strings
      strokeWidth: 8,
    },
  },
  plotOptions: {
    bar: {
      horizontal: true,
      barHeight: '80%',
    },
  },
  dataLabels: {
    enabled: false,
  },
  stroke: {
    width: 0,
  },

  grid: {
    show: false,
    padding: {
      top: 0,
    },
  },

  tooltip: {
    shared: false,
    x: {
      formatter: function (val: number) {
        return val
      },
    },
    y: {
      formatter: function (val: number) {
        return Math.abs(val) + 'MWh'
      },
    },
  },
  xaxis: {
    labels: {
      show: true,
      style: { colors: labelColor.value, fontSize: '12px' }, // Change axis labels color
      formatter: (val: number) => `${Math.abs(Math.round(val))}%`,
    },
    axisBorder: { show: true },
    categories: props.categories,
  },
  yaxis: {
    stepSize: 1,
    labels: {
      show: true,
      style: { colors: labelColor.value, fontSize: '12px' }, // Change axis labels color
    },
  },
}))
const series = computed(() => {
  if (!props.series || props.series.length === 0) {
    console.warn('Series is empty, skipping update')
    return []
  }
  return props.series
})
</script>

<template>
  <div>
    <!-- {{ props.series }} -->
    <apexchart
      :options="chartOptions"
      :series="series"
      type="bar"
      :height="categories.length * 30 + 60"
    />
  </div>
</template>
