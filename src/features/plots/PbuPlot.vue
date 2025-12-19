<script setup lang="ts">
import { computed, type Ref } from 'vue'
import { useRoute } from 'vue-router'
import { usePbuPlot } from '@/api/pbu/usePbuPlot'
import { usePlotMeasuresUrlSync } from './hooks'
import PlotChart from './components/PlotChart.vue'

const labels = {
  temp: 'Temperature (°C)',
  soc: 'SoC (%)',
  voltage: 'Voltage (V)',
  current: 'Current (A)',
  power: 'Power (kW)',
}

type PlotTrace = {
  x: string[]
  y: number[]
  name?: string
  id: number
}

const route = useRoute()
const stringId = computed(
  () =>
    Number(
      Array.isArray(route.params.stringId) ? route.params.stringId[0] : route.params.stringId,
    ) || 0,
)
const pbuId = computed(
  () => Number(Array.isArray(route.params.pbuId) ? route.params.pbuId[0] : route.params.pbuId) || 0,
)

const measures = usePlotMeasuresUrlSync()

const { detailed, overlay, isLoading } = usePbuPlot(
  stringId,
  pbuId,
  measures.measure1 as Ref,
  measures.overlay as Ref,
)

const sensorPositions = computed(() => {
  if (!detailed.value) return []
  return [...(detailed.value as (PlotTrace | undefined)[])]
    .filter((item): item is PlotTrace => !!item && Number.isFinite(item.id))
    .sort((a: PlotTrace, b: PlotTrace) => a.id - b.id)
    .map((item: PlotTrace) => ({
      label: item.name || `Sensor ${item.id}`,
      id: item.id,
    }))
})

const childrenData = computed(() => {
  if (!detailed.value) return undefined
  return (detailed.value as (PlotTrace | undefined)[])
    .filter((item): item is PlotTrace => !!item && Number.isFinite(item.id))
    .map((item: PlotTrace) => ({
      x: item.x,
      y: item.y,
      id: item.id,
    }))
})

const measureLabel = computed(() => labels[measures.measure1.value] || 'Measure 1')

const overlayConfig = computed(() => {
  if (measures.overlay.value === 'current') {
    return {
      yAxisLabel: 'PBU Current (A)',
      color: '#000',
    }
  }
  if (measures.overlay.value === 'power') {
    return {
      yAxisLabel: 'PBU Power (kW)',
      color: '#000',
      transform: (val: number) => val || 0,
    }
  }
  return undefined
})

const overlayLabel = computed(() => {
  if (measures.overlay.value === 'current') return 'PBU Current'
  if (measures.overlay.value === 'power') return 'PBU Power'
  return undefined
})
</script>

<template>
  <PlotChart
    :children="sensorPositions"
    :children-data="childrenData"
    :is-loading-children="isLoading"
    :overlay-data="measures.overlay.value ? overlay || undefined : undefined"
    :overlay-label="overlayLabel"
    :overlay-config="overlayConfig"
    :is-loading-overlay="isLoading"
    :measure-label="measureLabel"
  />
</template>
