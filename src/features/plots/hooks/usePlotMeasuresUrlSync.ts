import { computed } from 'vue'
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

  const measure1 = computed<Measure>({
    get() {
      return isValidMeasure(route.query.measure1) ? (route.query.measure1 as Measure) : 'temp'
    },
    set(val: Measure) {
      router.replace({ query: { ...route.query, measure1: val ?? '' } })
    },
  })

  const measure2 = computed<Measure | null>({
    get() {
      return isValidMeasure(route.query.measure2) ? (route.query.measure2 as Measure) : null
    },
    set(val: Measure | null) {
      const newQuery = { ...route.query }
      if (val) newQuery.measure2 = val
      else delete newQuery.measure2
      router.replace({ query: newQuery })
    },
  })

  return { measure1, measure2, availableMeasures }
}
