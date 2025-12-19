<script setup lang="ts">
import { computed, type Ref } from 'vue'
import { useRoute } from 'vue-router'
import { useStringPlot } from '@/api/string/useStringPlot'
import { usePlotMeasuresUrlSync } from './hooks'
import PlotChart from './components/PlotChart.vue'

const labels = {
  temp: 'Temperature (°C)',
  soc: 'SoC (%)',
  voltage: 'Voltage (V)',
  current: 'Current (A)',
  power: 'Power (kW)',
}

const route = useRoute()
const stringId = computed(
  () =>
    Number(
      Array.isArray(route.params.stringId) ? route.params.stringId[0] : route.params.stringId,
    ) || 0,
)

// MEASURES OPTIONS
const measures = usePlotMeasuresUrlSync()

const { detailed, overlay, isLoading } = useStringPlot(
  stringId,
  measures.measure1 as Ref,
  measures.overlay as Ref,
)

// API call for overlay data
// const { stringCurrent: stringCurrentOverlay, isLoading: isLoadingOverlay } = useStringPlot(
//   stringId,
//   computed(() => measures.overlay.value) as Ref,
// )

// Generate PBU list (28 PBUs per string)
const pbus = computed(() =>
  Array.from({ length: 28 }, (_, i) => ({ label: `PBU ${i + 1}`, id: i + 1 })),
)

// Measure label for the primary Y-axis
const measureLabel = computed(() => labels[measures.measure1.value] || 'Measure 1')

// Overlay configuration
const overlayConfig = computed(() => {
  if (measures.overlay.value === 'current') {
    return {
      yAxisLabel: 'String Current (A)',
      color: '#000',
    }
  } else if (measures.overlay.value === 'power') {
    return {
      yAxisLabel: 'String Power (KW)',
      color: '#000',
      transform: (val: number) => val || 0, // Convert to KW
    }
  }
  return undefined
})

const overlayLabel = computed(() => {
  if (measures.overlay.value === 'current') return 'String Current'
  if (measures.overlay.value === 'power') return 'String Power'
  return undefined
})
</script>

<template>
  <PlotChart
    :children="pbus"
    :children-data="detailed || undefined"
    :is-loading-children="isLoading"
    :overlay-data="measures.overlay.value ? overlay || undefined : undefined"
    :overlay-label="overlayLabel"
    :overlay-config="overlayConfig"
    :is-loading-overlay="isLoading"
    :measure-label="measureLabel"
  />
</template>
