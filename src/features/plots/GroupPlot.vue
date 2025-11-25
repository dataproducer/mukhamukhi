<script setup lang="ts">
import { computed, type Ref } from 'vue'
import { useRoute } from 'vue-router'
import { useGroupPlot } from '@/api/group/useGroupPlot'
import { usePlotMeasuresUrlSync } from './hooks'
import PlotChart from './components/PlotChart.vue'
import { useBreadcrumbsStore } from '@/views/analysis/features/breadcrumbs/useBreadcrumbsStore'
import { useGroupList, useStringList } from '@/api'

const labels = {
  temp: 'Temperature (°C)',
  soc: 'SoC (%)',
  voltage: 'Voltage (V)',
  current: 'Current (A)',
  power: 'Power (kW)',
}

const route = useRoute()
const store = useBreadcrumbsStore()
const groupId = computed(() => store.levelIds.group)
const systemId = computed(() => store.levelIds.system)
// MEASURES OPTIONS
const measures = usePlotMeasuresUrlSync()

// Check if we're showing strings (leaf group) or groups (non-leaf)
const isLeafGroup = computed(() => route.name === 'group')

// Get appropriate list data - conditionally fetch based on route context
// For groups: fetch when not leaf (showing child groups)
const groupsGroupId = computed(() => (isLeafGroup.value ? undefined : groupId.value))
const { data: groupsList } = useGroupList(systemId, groupsGroupId)

// For strings: fetch when leaf (showing strings)
const stringsGroupId = computed(() => (isLeafGroup.value ? groupId.value : undefined))
const { data: stringsList } = useStringList(stringsGroupId)

const { measure: measure1, isLoading: isLoading1 } = useGroupPlot(
  groupId,
  measures.measure1 as Ref,
  systemId,
)

// API call for overlay data
const { groupCurrent: groupCurrentOverlay, isLoading: isLoadingOverlay } = useGroupPlot(
  groupId,
  computed(() => measures.overlay.value) as Ref,
  systemId,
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
      yAxisLabel: 'Group Current (A)',
      color: '#000',
    }
  } else if (measures.overlay.value === 'power') {
    return {
      yAxisLabel: 'Group Power (KW)',
      color: '#000',
      transform: (val: number) => val || 0, // Convert to KW
    }
  }
  return undefined
})

const overlayLabel = computed(() => {
  if (measures.overlay.value === 'current') return 'Group Current'
  if (measures.overlay.value === 'power') return 'Group Power'
  return undefined
})

// Navigation function: map group name or string name to navigation URL
const getNavigationUrl = (childId: number | string) => {
  if (isLeafGroup.value) {
    // We're in a leaf group, showing strings
    if (!stringsList.value) return undefined
    const string = stringsList.value.find((s) => s.string_name === childId)
    if (string) {
      return `/analysis/string/${string.string_id}`
    }
  } else {
    // We're in a non-leaf group, showing child groups

    if (!groupsList.value) return undefined
    const group = groupsList.value.find((g) => g.parent_name === childId)
    console.log('childId', childId, group, childId, groupsList.value)
    if (group) {
      return `/analysis/${group.is_leaf ? 'group' : 'groups'}/${group.group_id}`
    }
  }
  return undefined
}
</script>

<template>
  <PlotChart
    :children="children"
    :children-data="childrenData"
    :is-loading-children="isLoading1"
    :overlay-data="measures.overlay.value ? groupCurrentOverlay || undefined : undefined"
    :overlay-label="overlayLabel"
    :overlay-config="overlayConfig"
    :is-loading-overlay="isLoadingOverlay"
    :measure-label="measureLabel"
    :get-navigation-url="getNavigationUrl"
  />
</template>
