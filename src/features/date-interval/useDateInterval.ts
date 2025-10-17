import { ref, computed, nextTick, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

export type UseDateIntervalOptions = {
  // Defaults when URL is missing values
  defaultStart?: Date | string
  defaultEnd?: Date | string
  // Customize query param names if needed
  paramNames?: {
    start?: string
    end?: string
  }
}

function parseDate(val: unknown): Date | null {
  if (val == null) return null
  if (val instanceof Date) return isNaN(val.getTime()) ? null : val
  if (typeof val === 'string' || typeof val === 'number') {
    const d = new Date(val)
    return isNaN(d.getTime()) ? null : d
  }
  return null
}

function startOfHour(d: Date): Date {
  const out = new Date(d)
  out.setMinutes(0, 0, 0)
  return out
}

function toQueryValue(d: Date): string {
  // Store full ISO to preserve timezone context and ensure uniqueness
  return startOfHour(d).toISOString()
}

export function useDateInterval(options: UseDateIntervalOptions = {}) {
  const route = useRoute()
  const router = useRouter()

  const startKey = options.paramNames?.start ?? 'start'
  const endKey = options.paramNames?.end ?? 'end'

  // Resolve defaults
  const now = startOfHour(new Date())
  const resolvedDefaultEnd = parseDate(options.defaultEnd) ?? now
  const resolvedDefaultStart =
    parseDate(options.defaultStart) ?? new Date(resolvedDefaultEnd.getTime() - 24 * 3600 * 1000)

  // Initialize from URL or defaults
  const start = ref<Date>(parseDate(route.query[startKey]) ?? resolvedDefaultStart)
  const end = ref<Date>(parseDate(route.query[endKey]) ?? resolvedDefaultEnd)

  // Ensure URL contains canonical values on first tick
  nextTick(() => {
    const qStart = route.query[startKey]
    const qEnd = route.query[endKey]
    if (!qStart || !qEnd) {
      const query = { ...route.query }
      query[startKey] = toQueryValue(start.value)
      query[endKey] = toQueryValue(end.value)
      router.replace({ query })
    }
  })

  // Push updates to URL when local refs change
  watch(
    [start, end],
    ([s, e]) => {
      const next = { ...route.query }
      const nextStart = toQueryValue(s)
      const nextEnd = toQueryValue(e)
      if (next[startKey] !== nextStart || next[endKey] !== nextEnd) {
        next[startKey] = nextStart
        next[endKey] = nextEnd
        router.replace({ query: next })
      }
    },
    { flush: 'post' },
  )

  // React to external URL changes
  watch(
    () => [route.query[startKey], route.query[endKey]],
    ([qStart, qEnd]) => {
      const pStart = parseDate(qStart)
      const pEnd = parseDate(qEnd)
      if (pStart && pStart.getTime() !== start.value.getTime()) start.value = startOfHour(pStart)
      if (pEnd && pEnd.getTime() !== end.value.getTime()) end.value = startOfHour(pEnd)
    },
  )

  const range = computed(() => ({ start: start.value, end: end.value }))

  function setStartDate(v: Date | string) {
    const d = parseDate(v)
    if (!d) return
    start.value = startOfHour(d)
    // Ensure start <= end
    if (start.value.getTime() > end.value.getTime()) end.value = new Date(start.value)
  }

  function setEndDate(v: Date | string) {
    const d = parseDate(v)
    if (!d) return
    end.value = startOfHour(d)
    // Ensure start <= end
    if (start.value.getTime() > end.value.getTime()) start.value = new Date(end.value)
  }

  function setRange(nextStart: Date | string, nextEnd: Date | string) {
    const s = parseDate(nextStart)
    const e = parseDate(nextEnd)
    if (!s || !e) return
    const sn = startOfHour(s)
    const en = startOfHour(e)
    if (sn.getTime() <= en.getTime()) {
      start.value = sn
      end.value = en
    } else {
      // If inverted, anchor end by default
      start.value = en
      end.value = en
    }
  }

  return {
    start,
    end,
    range,
    setStartDate,
    setEndDate,
    setRange,
    // Expose param keys for consumers that need them
    paramKeys: { start: startKey, end: endKey },
  }
}
