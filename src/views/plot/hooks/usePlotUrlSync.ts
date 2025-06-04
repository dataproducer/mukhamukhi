import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { parsePbuRanges, formatPbuRanges } from '../utils/pbuRanges'

export function usePlotUrlSync(pbuCount: number) {
  const route = useRoute()
  const router = useRouter()

  // --- Measures ---
  const availableMeasures = ['temp', 'soc', 'voltage', 'current', 'power'] as const
  type Measure = (typeof availableMeasures)[number]

  function isValidMeasure(val: unknown): val is Measure {
    return availableMeasures.includes(val as Measure)
  }

  const measure1 = ref<Measure>(
    isValidMeasure(route.query.measure1) ? (route.query.measure1 as Measure) : 'temp',
  )
  const measure2 = ref<Measure | null>(
    isValidMeasure(route.query.measure2) ? (route.query.measure2 as Measure) : null,
  )

  watch([measure1, measure2], ([m1, m2]) => {
    const newQuery = { ...route.query }
    newQuery.measure1 = m1
    if (m2) newQuery.measure2 = m2
    else delete newQuery.measure2
    router.replace({ query: newQuery })
  })

  // --- Date Range ---
  function parseDate(val: unknown): Date | null {
    if (typeof val === 'string') {
      const d = new Date(val)
      return isNaN(d.getTime()) ? null : d
    }
    return null
  }
  const defaultEnd = new Date()
  const defaultStart = new Date(defaultEnd)
  defaultStart.setDate(defaultEnd.getDate() - 6)
  const start = ref<Date>(parseDate(route.query.start) || defaultStart)
  const end = ref<Date>(parseDate(route.query.end) || defaultEnd)

  watch([start, end], ([s, e]) => {
    const newQuery = { ...route.query }
    newQuery.start = s.toISOString().slice(0, 10)
    newQuery.end = e.toISOString().slice(0, 10)
    router.replace({ query: newQuery })
  })

  // --- PBUs ---
  const pbuStatus = ref<Record<number, boolean>>({})
  for (let i = 1; i <= pbuCount; i++) pbuStatus.value[i] = true
  const initialEnabledPbus = parsePbuRanges(
    typeof route.query.pbus === 'string' ? route.query.pbus : '',
  )
  if (initialEnabledPbus.length) {
    Object.keys(pbuStatus.value).forEach((id) => (pbuStatus.value[Number(id)] = false))
    initialEnabledPbus.forEach((id) => {
      if (pbuStatus.value[id] !== undefined) pbuStatus.value[id] = true
    })
  }
  watch(
    () =>
      Object.entries(pbuStatus.value)
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        .filter(([_, v]) => v)
        .map(([id]) => Number(id)),
    (enabledPbus) => {
      const newQuery = { ...route.query }
      if (enabledPbus.length && enabledPbus.length !== pbuCount) {
        newQuery.pbus = formatPbuRanges(enabledPbus)
      } else {
        delete newQuery.pbus
      }
      router.replace({ query: newQuery })
    },
    { deep: true },
  )

  // --- Switches ---
  const overlayStringCurrent = ref(route.query.stringCurrent === '1')
  const singlePointHover = ref(route.query.singlePointHover === '1')
  watch([overlayStringCurrent, singlePointHover], ([stringCurrent, singleHover]) => {
    const newQuery = { ...route.query }
    newQuery.stringCurrent = stringCurrent ? '1' : '0'
    newQuery.singlePointHover = singleHover ? '1' : '0'
    router.replace({ query: newQuery })
  })

  return {
    measure1,
    measure2,
    start,
    end,
    pbuStatus,
    overlayStringCurrent,
    singlePointHover,
  }
}
