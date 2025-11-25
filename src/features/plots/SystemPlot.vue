<script setup lang="ts">
import { computed, type Ref } from 'vue'
import { useSystemPlot } from '@/api/system/useSystemPlot'
import { usePlotMeasuresUrlSync } from './hooks'
import PlotChart from './components/PlotChart.vue'
import { useBreadcrumbsStore } from '@/views/analysis/features/breadcrumbs/useBreadcrumbsStore'
import { useGroupList } from '@/api'

const labels = {
  temp: 'Temperature (°C)',
  soc: 'SoC (%)',
  voltage: 'Voltage (V)',
  current: 'Current (A)',
  power: 'Power (kW)',
}

const store = useBreadcrumbsStore()
const systemId = computed(() => store.levelIds.system)
const measures = usePlotMeasuresUrlSync()

// Get groups list to map names to IDs
const { data: groupsList } = useGroupList(systemId)

const { measure: measure1, isLoading: isLoading1 } = useSystemPlot(
  systemId,
  measures.measure1 as Ref,
)

// API call for overlay data
const { systemCurrent: systemCurrentOverlay, isLoading: isLoadingOverlay } = useSystemPlot(
  systemId,
  computed(() => measures.overlay.value) as Ref,
)

// Generate children list from measure1 data
const children = computed(() => {
  if (measure1.value && measure1.value.length > 0) {
    return measure1.value.map((item) => ({
      label: item.name,
      id: item.id,
    }))
  }
  return []
})

// Transform measure1 data to match PlotTrace type
const childrenData = computed(() => {
  if (!measure1.value) return undefined
  return measure1.value.map((item) => ({
    x: item.x,
    y: item.y,
    id: item.id,
  }))
})

// Measure label for the primary Y-axis
const measureLabel = computed(() => labels[measures.measure1.value] || 'Measure 1')

// Overlay configuration
const overlayConfig = computed(() => {
  if (measures.overlay.value === 'current') {
    return {
      yAxisLabel: 'System Current (A)',
      color: '#000',
    }
  } else if (measures.overlay.value === 'power') {
    return {
      yAxisLabel: 'System Power (KW)',
      color: '#000',
      transform: (val: number) => val || 0, // Convert to KW
    }
  }
  return undefined
})

const overlayLabel = computed(() => {
  if (measures.overlay.value === 'current') return 'System Current'
  if (measures.overlay.value === 'power') return 'System Power'
  return undefined
})

// Navigation function: map group name to navigation URL
const getNavigationUrl = (childId: number | string) => {
  if (!groupsList.value) return undefined
  const group = groupsList.value.find((g) => g.parent_name === childId)
  if (group) {
    return `/analysis/${group.is_leaf ? 'group' : 'groups'}/${group.group_id}`
  }
  return undefined
}
</script>

<template>
  <PlotChart
    :children="children"
    :children-data="childrenData"
    :is-loading-children="isLoading1"
    :overlay-data="measures.overlay.value ? systemCurrentOverlay || undefined : undefined"
    :overlay-label="overlayLabel"
    :overlay-config="overlayConfig"
    :is-loading-overlay="isLoadingOverlay"
    :measure-label="measureLabel"
    :get-navigation-url="getNavigationUrl"
  />
</template>
