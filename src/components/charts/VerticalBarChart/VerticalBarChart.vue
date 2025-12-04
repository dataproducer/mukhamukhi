<script setup lang="ts">
import { computed } from 'vue'
import { useDarkMode } from '@/composables/useDarkMode'
import { formatValue } from '@/utils/number'

const props = withDefaults(
  defineProps<{
    series: { name: string; data: (number | null)[] }[]
    categories?: string[]
    height?: number
    colors?: string[]
  }>(),
  {
    height: 320,
    categories: () => [],
    colors: () => ['#009A43'],
  },
)

const { isDark } = useDarkMode()

const chartHeight = computed(() => props.height)
const labelColor = computed(() => (isDark.value ? '#FFFFFF' : '#000000'))
const chartTitle = computed(() => props.series?.[0]?.name ?? '')

const chartOptions = computed(() => ({
  chart: {
    type: 'bar',
    height: chartHeight.value,
    toolbar: { show: false },
    stacked: false,
  },
  legend: {
    show: props.series.length > 1,
    labels: { colors: labelColor.value },
  },
  colors: props.colors,
  plotOptions: {
    bar: {
      columnWidth: '35%',
      borderRadius: 4,
    },
  },
  dataLabels: { enabled: false },
  stroke: {
    show: true,
    width: 2,
    colors: ['transparent'],
  },
  grid: {
    strokeDashArray: 5,
  },
  tooltip: {
    theme: isDark.value ? 'dark' : 'light',
    y: {
      formatter: (value: number) => `${formatValue(value ?? 0)} %`,
    },
    followCursor: true,
  },
  xaxis: {
    categories: props.categories,
    labels: {
      show: true,
      style: { colors: labelColor.value, fontSize: '12px' },
    },
    axisBorder: { show: false },
    axisTicks: { show: false },
  },
  yaxis: {
    min: 20,
    max: 100,
    tickAmount: 4,
    labels: {
      style: { colors: labelColor.value, fontSize: '12px' },
      formatter: (value: number) => formatValue(value ?? 0),
    },
    title: {
      text: chartTitle.value,
      style: { color: labelColor.value, fontSize: '12px' },
    },
  },
}))

const seriesToRender = computed(() => {
  if (!props.series || props.series.length === 0) {
    console.warn('Series is empty, skipping update')
    return []
  }

  return props.series
})
</script>

<template>
  <div class="w-full flex items-center justify-center">
    <apexchart
      v-if="seriesToRender.length > 0"
      :options="chartOptions"
      :series="seriesToRender"
      type="bar"
      :height="chartHeight"
      class="w-full"
    />
    <div v-else class="text-sm text-muted-foreground">No data available</div>
  </div>
</template>
