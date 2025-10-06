import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

export type Group = { label: string; id: number }
export type Metric =
  | 'avg'
  | 'min'
  | 'max'
  | 'total'
  | 'count'
  | 'sum_power'
  | 'avg_current'
  | 'sum_voltage'
  | 'min_current'
  | 'max_current'
  | 'avg_temp'
  | 'min_temp'
  | 'max_temp'
  | 'avg_soc'
  | 'min_soc'
  | 'max_soc'
export type Trend =
  | 'temp'
  | 'soc'
  | 'dischargeRuntime'
  | 'dischargeDuration'
  | 'energyDischarged'
  | 'voltage'
  | 'current'
  | 'power'

export const trendLabels: Record<Trend, string> = {
  temp: 'Temperature (ºC)',
  soc: 'SoC',
  dischargeRuntime: 'Discharge Runtime (H)',
  dischargeDuration: 'Discharge Duration (H)',
  energyDischarged: 'Energy discharged (kWh)',
  voltage: 'Voltage (V)',
  current: 'Current (A)',
  power: 'Power (kW)',
}

export const trendUnits: Record<Trend, string> = {
  temp: 'ºC',
  soc: '%',
  dischargeRuntime: 'H',
  dischargeDuration: 'H',
  energyDischarged: 'MWh',
  voltage: 'V',
  current: 'A',
  power: 'kW',
}

export const useTrendStore = defineStore('trend', () => {
  const groups = ref<Group[]>([])
  const selectedGroups = ref<number[]>([])

  const metrics = ref<Metric[]>([])
  const selectedMetrics = ref<Metric[]>([])

  const trends = ref<Trend[]>([])

  const route = useRoute()
  const router = useRouter()

  const selectedTrend = computed(() => (route.query.trend || 'temp') as Trend)

  const setMetrics = (m: Metric[]) => {
    metrics.value = m
    selectedMetrics.value = m.map((m) => m)
  }
  const setTrends = (tr: Trend[]) => {
    trends.value = tr
  }

  const setGroups = (g: Group[]) => {
    groups.value = g
    selectedGroups.value = g.map((g) => g.id)
  }

  const setCurrentTrend = (trend: Trend) => {
    router.push({
      query: {
        ...route.query,
        trend,
      },
    })
  }

  const initGroupsAndMetrics = (
    initGroups: Group[],
    initMetrics: Metric[],
    initTrends: Trend[],
  ) => {
    groups.value = initGroups
    selectedGroups.value = initGroups.map((g) => g.id)

    metrics.value = initMetrics
    selectedMetrics.value = [...initMetrics]

    trends.value = [...initTrends]
  }

  const setSelectedGroups = (ids: number[]) => {
    // Only update if different to avoid triggering watchers unnecessarily
    if (
      ids.length !== selectedGroups.value.length ||
      ids.some((id, i) => id !== selectedGroups.value[i])
    ) {
      selectedGroups.value = [...ids]
    }
  }

  const clearSelectedGroups = () => {
    if (selectedGroups.value.length > 0) {
      selectedGroups.value = []
    }
  }

  const setSelectedMetrics = (metricsList: Metric[]) => {
    if (
      metricsList.length !== selectedMetrics.value.length ||
      metricsList.some((m, i) => m !== selectedMetrics.value[i])
    ) {
      selectedMetrics.value = [...metricsList]
    }
  }

  return {
    // state
    groups,
    selectedGroups,
    metrics,
    selectedMetrics,
    trends,

    // actions/computed
    setMetrics,
    setTrends,
    setGroups,
    selectedTrend,
    setCurrentTrend,
    initGroupsAndMetrics,
    setSelectedGroups,
    clearSelectedGroups,
    setSelectedMetrics,
  }
})
