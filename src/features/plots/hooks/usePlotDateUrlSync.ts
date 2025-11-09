import { ref, watch, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'

export function usePlotDateUrlSync() {
  const route = useRoute()
  const router = useRouter()

  // Default: last 7 days
  const defaultEnd = new Date()
  const defaultStart = new Date(defaultEnd)
  //defaultStart.setDate(defaultEnd.getDate() - 1)
  defaultStart.setHours(0,0,0,0);

  function parseDate(val: unknown): Date | null {
    if (typeof val === 'string') {
      const d = new Date(val)
      return isNaN(d.getTime()) ? null : d
    }
    return null
  }

  // Initialize from URL or defaults
  const start = ref<Date>(parseDate(route.query.start) || defaultStart)
  const end = ref<Date>(parseDate(route.query.end) || defaultEnd)

  function toDateParam(d: Date | null): string {
    return d ? d.toISOString().slice(0, 10) : ''
  }

  // On mount, if start/end missing, update URL
  nextTick(() => {
    if (!route.query.start || !route.query.end) {
      const newQuery = { ...route.query }
      newQuery.start = toDateParam(start.value)
      newQuery.end = toDateParam(end.value)
      router.replace({ query: newQuery })
    }
  })

  // Always keep start/end in URL (even if default)
  watch(
    [start, end],
    ([s, e]) => {
      const newQuery = { ...route.query }
      newQuery.start = toDateParam(s)
      newQuery.end = toDateParam(e)
      router.replace({ query: newQuery })
    },
    { immediate: true },
  )

  // Watch for changes in the route query and update refs
  watch(
    () => [route.query.start, route.query.end],
    ([newStart, newEnd]) => {
      const parsedStart = parseDate(newStart)
      const parsedEnd = parseDate(newEnd)
      if (parsedStart && parsedStart.getTime() !== start.value.getTime()) {
        start.value = parsedStart
      }
      if (parsedEnd && parsedEnd.getTime() !== end.value.getTime()) {
        end.value = parsedEnd
      }
    },
  )

  return { start, end }
}
