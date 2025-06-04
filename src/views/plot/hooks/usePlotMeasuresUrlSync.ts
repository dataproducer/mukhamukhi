import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const availableMeasures = [
  { label: 'No Measure', value: null },
  { label: 'Temperature', value: 'temp' },
  { label: 'SoC', value: 'soc' },
  { label: 'Voltage', value: 'voltage' },
  { label: 'Current', value: 'current' },
  { label: 'Power', value: 'power' },
] as const
export type Measure = (typeof availableMeasures)[number]['value']

function isValidMeasure(val: unknown): val is Measure {
  return availableMeasures.some((m) => m.value === val)
}

export function usePlotMeasuresUrlSync() {
  const route = useRoute()
  const router = useRouter()

  // Always use defaults if missing
  const measure1 = ref<Measure>(
    isValidMeasure(route.query.measure1) ? (route.query.measure1 as Measure) : 'temp',
  )
  const measure2 = ref<Measure | null>(
    isValidMeasure(route.query.measure2) ? (route.query.measure2 as Measure) : null,
  )

  // Always keep both in URL (for sharing/bookmarking)
  watch(
    [measure1, measure2],
    ([m1, m2]) => {
      const newQuery = { ...route.query }
      newQuery.measure1 = m1 === null ? '' : String(m1)
      if (m2) newQuery.measure2 = String(m2)
      else delete newQuery.measure2
      router.replace({ query: newQuery })
    },
    { immediate: true },
  )

  return { measure1, measure2, availableMeasures }
}
