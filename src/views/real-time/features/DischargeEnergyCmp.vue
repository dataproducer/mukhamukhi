<script setup lang="ts">
import { computed } from 'vue'
import { useRealTimeSummary } from '@/api'
import { useDarkMode } from '@/composables/useDarkMode'
import { clover, darkForeground, midnight, mist, titanium } from '@/config/colors'

const { data: realTimeSummary } = useRealTimeSummary()

const categories = ['Today', 'Yesterday', '7-Day Avg']

const { isDark } = useDarkMode()

const energyData = computed(() => {
  const summary = realTimeSummary.value
  return [
    30, 45, 35,
    // summary?.discharged_energy_today ?? 30,
    // summary?.discharged_energy_yesterday ?? 45,
    // summary?.discharged_energy_7day_avg ?? 33,
  ]
})

const series = computed(() => [{ name: 'Daily Production (MWh)', data: energyData.value }])

const chartOptions = computed(() => ({
  chart: {
    type: 'bar',
    toolbar: { show: false },
  },
  plotOptions: {
    bar: {
      horizontal: true,
      barHeight: '60%',
      borderRadius: 6,
    },
  },
  dataLabels: { enabled: false },
  colors: [clover],
  grid: {
    borderColor: isDark.value ? mist : titanium,
    strokeDashArray: 4,
    xaxis: {
      lines: {
        show: true,
      },
    },
    yaxis: {
      lines: {
        show: false,
      },
    },
  },
  xaxis: {
    categories,
    labels: {
      style: {
        colors: isDark.value ? darkForeground : midnight,
        fontFamily: 'UniNeue',
        fontSize: '12px',
      },
      formatter: (val: number) => `${val.toFixed(1)} MWh`,
    },
    axisBorder: { show: false, colors: isDark.value ? darkForeground : 'red' },
    // axisTicks: { show: false },
  },
  yaxis: {
    labels: {
      style: {
        colors: isDark.value ? darkForeground : midnight,
        fontFamily: 'UniNeue',
        fontSize: '12px',
      },
    },
  },
  tooltip: {
    theme: isDark.value ? 'dark' : 'light',
    y: {
      formatter: (val: number) => `${val.toFixed(1)} MWh`,
    },
  },
}))
</script>

<template>
  <div class="h-full rounded border border-border bg-white dark:bg-background p-6">
    <div class="mb-4 flex flex-col gap-1">
      <h2 class="text-lg font-bold">Discharge Energy Comparison</h2>
      <p class="text-sm">Daily production (kWh)</p>
    </div>
    <apexchart type="bar" height="320" :options="chartOptions" :series="series" />
  </div>
</template>
