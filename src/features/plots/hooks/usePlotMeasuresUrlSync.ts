import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const availableMeasures = [
  { label: 'Temperature', value: 'temp' },
  { label: 'SoC', value: 'soc' },
  { label: 'Voltage', value: 'voltage' },
  { label: 'Power', value: 'power' },
] as const
export type Measure = (typeof availableMeasures)[number]['value']

const overlayOptions = [
  { label: 'Select String Overlay', value: null },
  { label: 'String Current', value: 'current' },
  { label: 'String Power', value: 'power' },
] as const
export type Overlay = (typeof overlayOptions)[number]['value']

function isValidMeasure(val: unknown): val is Measure {
  return availableMeasures.some((m) => m.value === val)
}

function isValidOverlay(val: unknown): val is Overlay {
  return overlayOptions.some((m) => m.value === val)
}

export function usePlotMeasuresUrlSync() {
  const route = useRoute()
  const router = useRouter()

  const measure1 = computed<Measure>({
    get() {
      return isValidMeasure(route.query.measure1) ? (route.query.measure1 as Measure) : 'voltage'
    },
    set(val: Measure) {
      router.replace({ query: { ...route.query, measure1: val ?? '' } })
    },
  })

  const overlay = computed<Overlay>({
    get() {
      return isValidOverlay(route.query.overlay) ? (route.query.overlay as Overlay) : null
    },
    set(val: Overlay) {
      const newQuery = { ...route.query }
      if (val) newQuery.overlay = val
      else delete newQuery.overlay
      router.replace({ query: newQuery })
    },
  })

  return { measure1, overlay, availableMeasures, overlayOptions }
}
