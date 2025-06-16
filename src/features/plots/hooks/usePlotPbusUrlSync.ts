import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { parsePbuRanges, formatPbuRanges } from '../utils/pbuRanges'

export function usePlotPbusUrlSync(pbuCount: number) {
  const route = useRoute()
  const router = useRouter()

  // Initialize all PBUs as enabled
  const pbuStatus = ref<Record<number, boolean>>({})
  for (let i = 1; i <= pbuCount; i++) pbuStatus.value[i] = true

  // Parse enabled PBUs from URL, distinguishing undefined vs ''
  const rawQuery = route.query.pbus
  if (typeof rawQuery === 'string') {
    if (rawQuery === '') {
      Object.keys(pbuStatus.value).forEach((id) => (pbuStatus.value[Number(id)] = false))
    } else {
      const initialEnabledPbus = parsePbuRanges(rawQuery)
      if (initialEnabledPbus.length) {
        Object.keys(pbuStatus.value).forEach((id) => (pbuStatus.value[Number(id)] = false))
        initialEnabledPbus.forEach((id) => {
          if (pbuStatus.value[id] !== undefined) pbuStatus.value[id] = true
        })
      }
    }
  }

  // Update PBUs in URL: '' for none, formatted for some, omit for all
  watch(
    () =>
      Object.entries(pbuStatus.value)
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        .filter(([_, v]) => v)
        .map(([id]) => Number(id)),
    (enabledPbus) => {
      const newQuery = { ...route.query }
      if (enabledPbus.length === 0) {
        newQuery.pbus = ''
      } else if (enabledPbus.length !== pbuCount) {
        newQuery.pbus = formatPbuRanges(enabledPbus)
      } else {
        delete newQuery.pbus
      }
      router.replace({ query: newQuery })
    },
    { deep: true, immediate: true },
  )

  return { pbuStatus }
}
