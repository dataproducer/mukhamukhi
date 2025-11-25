<script setup lang="ts">
import { computed, type Ref } from 'vue'
import { useCustomerPlot } from '@/api/customer/useCustomerPlot'
import { usePlotMeasuresUrlSync } from './hooks'
import PlotChart from './components/PlotChart.vue'
import { useBreadcrumbsStore } from '@/views/analysis/features/breadcrumbs/useBreadcrumbsStore'
import { useSystemsList } from '@/api'

const labels = {
  temp: 'Temperature (°C)',
  soc: 'SoC (%)',
  voltage: 'Voltage (V)',
  current: 'Current (A)',
  power: 'Power (kW)',
}

const store = useBreadcrumbsStore()
const customerId = computed(() => store.levelIds.customer)
const measures = usePlotMeasuresUrlSync()

// Get systems list to map names to IDs
const { data: systemsList } = useSystemsList(customerId)

const { measure: measure1, isLoading: isLoading1 } = useCustomerPlot(
  customerId,
  measures.measure1 as Ref,
)

// API call for overlay data
const { customerCurrent: customerCurrentOverlay, isLoading: isLoadingOverlay } = useCustomerPlot(
  customerId,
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
      yAxisLabel: 'Customer Current (A)',
      color: '#000',
    }
  } else if (measures.overlay.value === 'power') {
    return {
      yAxisLabel: 'Customer Power (KW)',
      color: '#000',
      transform: (val: number) => val || 0, // Convert to KW
    }
  }
  return undefined
})

const overlayLabel = computed(() => {
  if (measures.overlay.value === 'current') return 'Customer Current'
  if (measures.overlay.value === 'power') return 'Customer Power'
  return undefined
})

// Navigation function: map system name to navigation URL
const getNavigationUrl = (childId: number | string) => {
  if (!systemsList.value) return undefined
  const system = systemsList.value.find((s) => s.system_name === childId)
  if (system) {
    return `/analysis/system/${system.system_id}`
  }
  return undefined
}
</script>

<template>
  <PlotChart
    :children="children"
    :children-data="childrenData"
    :is-loading-children="isLoading1"
    :overlay-data="measures.overlay.value ? customerCurrentOverlay || undefined : undefined"
    :overlay-label="overlayLabel"
    :overlay-config="overlayConfig"
    :is-loading-overlay="isLoadingOverlay"
    :measure-label="measureLabel"
    :get-navigation-url="getNavigationUrl"
  />
</template>
