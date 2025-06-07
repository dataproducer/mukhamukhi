import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { parsePbuRanges, formatPbuRanges } from '../utils/pbuRanges'

export function usePlotPbusUrlSync(pbuCount: number) {
  const route = useRoute()
  const router = useRouter()

  // Initialize all PBUs as enabled
  const pbuStatus = ref<Record<number, boolean>>({})
  for (let i = 1; i <= pbuCount; i++) pbuStatus.value[i] = true

  // Parse enabled PBUs from URL
  const initialEnabledPbus = parsePbuRanges(
    typeof route.query.pbus === 'string' ? route.query.pbus : '',
  )
  if (initialEnabledPbus.length) {
    Object.keys(pbuStatus.value).forEach((id) => (pbuStatus.value[Number(id)] = false))
    initialEnabledPbus.forEach((id) => {
      if (pbuStatus.value[id] !== undefined) pbuStatus.value[id] = true
    })
  }

  // Always keep PBUs in URL (even if all enabled)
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
        delete newQuery.pbus // Remove from URL if all are enabled
      }
      router.replace({ query: newQuery })
    },
    { deep: true, immediate: true },
  )

  return { pbuStatus }
}
