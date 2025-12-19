<script setup lang="ts">
import { computed } from 'vue'
import { useRealTimeSummary } from '@/api'
import { clover, darkForeground, midnight, mist, titanium } from '@/config/colors'
import { useDarkMode } from '@/composables/useDarkMode'

const { data: realTimeSummary } = useRealTimeSummary()

const { isDark } = useDarkMode()

const timeLabels = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '23:59']

const colors = {
  actual: '#009A44',
  yesterday: '#C9C9C9',
}

const seriesToRender = computed(() => {
  //const actual = realTimeSummary.value?.discharged_energy_today ?? 0
  const actual = [30, 45, 33, 24, 30, 35, 38]
  //const yesterday = realTimeSummary.value?.discharged_energy_yesterday ?? 0
  const yesterday = 33

  return [
    {
      name: 'Actual',
      data: timeLabels.map((value, i) => actual[i]),
    },
    {
      name: "Yesterday's Average",
      data: timeLabels.map(() => yesterday),
    },
  ]
})

const chartOptions = computed(() => ({
  chart: {
    type: 'line',
    toolbar: { show: false },
    animations: { enabled: true },
  },
  dataLabels: { enabled: false },
  colors: [colors.actual, colors.yesterday],
  stroke: {
    curve: 'smooth',
    width: [3, 2],
    dashArray: [0, 6],
    colors: [clover, isDark.value ? darkForeground : titanium],
  },
  grid: {
    borderColor: isDark.value ? mist : titanium,
    strokeDashArray: 4,
  },
  markers: {
    size: 0,
    hover: { size: 5 },
    colors: [clover, isDark.value ? darkForeground : titanium],
  },
  xaxis: {
    categories: timeLabels,
    labels: {
      style: {
        colors: isDark.value ? titanium : midnight,
        fontFamily: 'UniNeue',
        fontSize: '12px',
      },
    },
    axisBorder: { show: false },
    axisTicks: { show: false },
  },
  yaxis: {
    labels: {
      style: {
        colors: isDark.value ? darkForeground : midnight,
        fontFamily: 'UniNeue',
        fontSize: '12px',
      },
      formatter: (val: number) => `${val.toFixed(0)}`,
    },
  },
  tooltip: {
    theme: isDark.value ? 'dark' : 'light',
    shared: true,
    x: { show: true },
    y: {
      formatter: (val: number) => `${val.toFixed(1)} kW`,
    },
  },
  legend: { show: false },
}))
</script>

<template>
  <div class="h-full rounded border border-border p-6">
    <div class="flex flex-wrap items-center justify-between gap-4">
      <h2 class="text-lg font-bold">Discharge Power</h2>
      <div class="flex items-center gap-5 text-sm font-medium">
        <div class="flex items-center gap-2">
          <span class="h-3 w-3 rounded-full bg-clover" aria-hidden="true" />
          <span>Actual</span>
        </div>
        <div class="flex items-center gap-2">
          <span class="h-3 w-3 rounded-full bg-gray-400" aria-hidden="true" />
          <span>Yesterday's Average</span>
        </div>
      </div>
    </div>

    <div class="mt-6">
      <apexchart type="line" height="320" :options="chartOptions" :series="seriesToRender" />
    </div>
  </div>
</template>
