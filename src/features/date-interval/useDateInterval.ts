import { ref, computed, nextTick, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { TimeBucket } from '@/api/types'

export type UseDateIntervalOptions = {
  // Defaults when URL is missing values
  defaultStart?: Date | string
  defaultEnd?: Date | string
  defaultBucket?: TimeBucket
  // Customize query param names if needed
  paramNames?: {
    start?: string
    end?: string
    bucket?: string
  }
}

function parseDate(val: unknown): Date | null {
  if (val == null) return null
  if (val instanceof Date) return isNaN(val.getTime()) ? null : val
  if (typeof val === 'string') {
    // Try parsing MM/DD/YY HH:mm format first (user input format)
    const displayMatch = val.match(/^(\d{2})\/(\d{2})\/(\d{2})\s+(\d{2}):(\d{2})$/)
    if (displayMatch) {
      const [, month, day, year, hour, minute] = displayMatch
      const mm = parseInt(month, 10)
      const dd = parseInt(day, 10)
      const yy = parseInt(year, 10)
      const hh = parseInt(hour, 10)
      const mi = parseInt(minute, 10)
      const fullYear = 2000 + yy
      const d = new Date(fullYear, mm - 1, dd, hh, mi)
      // Validate the date is correct
      if (
        d.getFullYear() === fullYear &&
        d.getMonth() === mm - 1 &&
        d.getDate() === dd &&
        !isNaN(d.getTime())
      ) {
        return d
      }
      return null
    }
    // Try parsing local time format (YYYY-MM-DDTHH:mm)
    const localMatch = val.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/)
    if (localMatch) {
      const [, year, month, day, hour, minute] = localMatch
      const d = new Date(
        parseInt(year, 10),
        parseInt(month, 10) - 1,
        parseInt(day, 10),
        parseInt(hour, 10),
        parseInt(minute, 10),
      )
      return isNaN(d.getTime()) ? null : d
    }
    // Fallback to standard Date parsing (for backwards compatibility)
    const d = new Date(val)
    return isNaN(d.getTime()) ? null : d
  }
  if (typeof val === 'number') {
    const d = new Date(val)
    return isNaN(d.getTime()) ? null : d
  }
  return null
}

function roundToFiveMinutes(d: Date): Date {
  const out = new Date(d)
  const minutes = out.getMinutes()
  const rounded = Math.round(minutes / 5) * 5
  if (rounded === 60) {
    // If it's 23:XX and rounds to 60, keep at 23:59 to avoid rolling to next day
    if (out.getHours() === 23) {
      out.setMinutes(59, 0, 0)
    } else {
      out.setHours(out.getHours() + 1, 0, 0, 0)
    }
  } else {
    out.setMinutes(rounded, 0, 0)
  }
  return out
}

function toQueryValue(d: Date): string {
  // Format as date only (YYYY-MM-DD) - time is handled by defaults
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// Parse date from URL and apply default time (00:00 for start, 23:59 for end)
function parseDateFromUrl(val: unknown, isEnd: boolean): Date | null {
  if (val == null) return null
  if (typeof val === 'string') {
    // Try parsing date-only format (YYYY-MM-DD)
    const dateOnlyMatch = val.match(/^(\d{4})-(\d{2})-(\d{2})$/)
    if (dateOnlyMatch) {
      const [, year, month, day] = dateOnlyMatch
      const d = new Date(
        parseInt(year, 10),
        parseInt(month, 10) - 1,
        parseInt(day, 10),
        isEnd ? 23 : 0,
        isEnd ? 59 : 0,
      )
      return isNaN(d.getTime()) ? null : d
    }
    // Try parsing old format with time (YYYY-MM-DDTHH:mm) for backwards compatibility
    const localMatch = val.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/)
    if (localMatch) {
      const [, year, month, day, hour, minute] = localMatch
      const d = new Date(
        parseInt(year, 10),
        parseInt(month, 10) - 1,
        parseInt(day, 10),
        parseInt(hour, 10),
        parseInt(minute, 10),
      )
      return isNaN(d.getTime()) ? null : d
    }
  }
  return null
}

// Compare dates by date portion only (ignoring time)
function datesEqualByDateOnly(d1: Date, d2: Date): boolean {
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  )
}

function parseBucket(val: unknown): TimeBucket | null {
  if (typeof val === 'string' && (val === 'minute' || val === 'hourly' || val === 'daily')) {
    return val as TimeBucket
  }
  return null
}

function getRangeHours(start: Date | null | undefined, end: Date | null | undefined): number {
  if (!(start instanceof Date) || !(end instanceof Date)) return 0
  const startTime = start.getTime()
  const endTime = end.getTime()
  if (!Number.isFinite(startTime) || !Number.isFinite(endTime)) return 0
  return Math.abs(endTime - startTime) / (1000 * 60 * 60)
}

function getAvailableBuckets(rangeHours: number): TimeBucket[] {
  if (rangeHours <= 72) {
    // Minute: allowed only if range ≤ 24 hours
    return ['minute', 'hourly', 'daily']
  } else if (rangeHours <= 7 * 24) {
    // Hourly: allowed only if range ≤ 3 days (72 hours)
    return ['hourly', 'daily']
  } else if (rangeHours <= 90 * 24) {
    // Daily: allowed only if range ≤ 90 days (2160 hours)
    return ['daily']
  } else {
    return ['daily']
  }
}

function adjustBucket(bucket: TimeBucket, availableBuckets: TimeBucket[]): TimeBucket {
  if (availableBuckets.includes(bucket)) {
    return bucket
  }
  // Adjust to closest available option
  const bucketOrder: TimeBucket[] = ['minute', 'hourly', 'daily']
  const currentIndex = bucketOrder.indexOf(bucket)
  // Find the closest valid bucket (prefer smaller granularity)
  for (let i = currentIndex; i < bucketOrder.length; i++) {
    if (availableBuckets.includes(bucketOrder[i])) {
      return bucketOrder[i]
    }
  }
  // Fallback to largest available bucket
  return availableBuckets[availableBuckets.length - 1]
}

export function useDateInterval(options: UseDateIntervalOptions = {}) {
  const route = useRoute()
  const router = useRouter()

  const startKey = options.paramNames?.start ?? 'start'
  const endKey = options.paramNames?.end ?? 'end'
  const bucketKey = options.paramNames?.bucket ?? 'bucket'

  // Flag to suppress URL updates (e.g., while popover is open)
  const suppressUrlUpdates = ref(false)

  const defaultStart = (() => {
    const d = new Date()
    d.setHours(0, 0, 0, 0) // today at midnight
    d.setDate(d.getDate() - 7) // go back 7 days
    return d
  })()

  const defaultEnd = (() => {
    const d = new Date()
    d.setHours(23, 59, 0, 0) // today end of day
    return d
  })()

  const resolvedDefaultStart = parseDate(options.defaultStart) ?? defaultStart
  const resolvedDefaultEnd = parseDate(options.defaultEnd) ?? defaultEnd

  // Initialize from URL or defaults
  const start = ref<Date>(parseDateFromUrl(route.query[startKey], false) ?? resolvedDefaultStart)
  const end = ref<Date>(parseDateFromUrl(route.query[endKey], true) ?? resolvedDefaultEnd)

  // Calculate range hours for bucket validation
  const rangeHours = computed(() => getRangeHours(start.value, end.value))
  const availableBuckets = computed(() => getAvailableBuckets(rangeHours.value))

  // Initialize bucket with validation
  const initialBucketRaw =
    parseBucket(route.query[bucketKey]) ?? options.defaultBucket ?? availableBuckets.value[0]
  const initialBucket = adjustBucket(initialBucketRaw, availableBuckets.value)
  const bucket = ref<TimeBucket>(initialBucket)

  // Ensure URL contains canonical values on first tick
  nextTick(() => {
    const qStart = route.query[startKey]
    const qEnd = route.query[endKey]
    const qBucket = route.query[bucketKey]
    if (!qStart || !qEnd || !qBucket) {
      const query = { ...route.query }
      query[startKey] = toQueryValue(start.value)
      query[endKey] = toQueryValue(end.value)
      query[bucketKey] = bucket.value
      router.replace({ query })
    }
  })

  // Validate and adjust bucket when range changes
  watch([rangeHours], () => {
    const adjusted = adjustBucket(bucket.value, availableBuckets.value)
    if (adjusted !== bucket.value) {
      bucket.value = adjusted
    }
  })

  // Push updates to URL when local refs change
  watch(
    [start, end, bucket],
    ([s, e, b]) => {
      // Skip URL update if suppressed
      if (suppressUrlUpdates.value) {
        return
      }

      const next = { ...route.query }
      const nextStart = toQueryValue(s)
      const nextEnd = toQueryValue(e)
      const currentBucket = b
      const adjustedBucket = adjustBucket(currentBucket, getAvailableBuckets(getRangeHours(s, e)))
      // Update bucket if it needs adjustment
      if (adjustedBucket !== currentBucket) {
        bucket.value = adjustedBucket
        return // Let the next watch cycle handle the URL update
      }
      if (
        next[startKey] !== nextStart ||
        next[endKey] !== nextEnd ||
        next[bucketKey] !== adjustedBucket
      ) {
        next[startKey] = nextStart
        next[endKey] = nextEnd
        next[bucketKey] = adjustedBucket
        router.replace({ query: next })
      }
    },
    { flush: 'post' },
  )

  // React to external URL changes
  watch(
    () => [route.query[startKey], route.query[endKey], route.query[bucketKey]],
    ([qStart, qEnd, qBucket]) => {
      const pStart = parseDateFromUrl(qStart, false)
      const pEnd = parseDateFromUrl(qEnd, true)
      const pBucket = parseBucket(qBucket)
      let startChanged = false
      let endChanged = false

      if (pStart && !datesEqualByDateOnly(pStart, start.value)) {
        // Only update if the date is valid and different
        if (!isNaN(pStart.getTime())) {
          start.value = pStart
          startChanged = true
        }
      }

      if (pEnd && !datesEqualByDateOnly(pEnd, end.value)) {
        // Only update if the date is valid and different
        if (!isNaN(pEnd.getTime())) {
          end.value = pEnd
          endChanged = true
        }
      }

      if (pBucket && pBucket !== bucket.value) {
        const adjusted = adjustBucket(pBucket, availableBuckets.value)
        bucket.value = adjusted
      }

      // Only adjust boundaries if dates were successfully updated
      if (startChanged || endChanged) {
        // Enforce minimum range and non-negative after URL-driven changes
        const minEnd = new Date(start.value.getTime() + MIN_RANGE_MS)
        if (end.value.getTime() < minEnd.getTime()) end.value = minEnd
        // Enforce maximum range
        const maxEnd = new Date(start.value.getTime() + MAX_RANGE_MS)
        if (end.value.getTime() > maxEnd.getTime()) end.value = maxEnd
        // Re-validate bucket after range change
        const adjusted = adjustBucket(bucket.value, availableBuckets.value)
        if (adjusted !== bucket.value) {
          bucket.value = adjusted
        }
      }
    },
  )

  const range = computed(() => ({ start: start.value, end: end.value }))

  const startUTC = computed(() => {
    const d = start.value
    return new Date(
      Date.UTC(
        d.getUTCFullYear(),
        d.getUTCMonth(),
        d.getUTCDate(),
        d.getUTCHours(),
        d.getUTCMinutes(),
        d.getUTCSeconds(),
        d.getUTCMilliseconds(),
      ),
    )
  })

  const endUTC = computed(() => {
    const d = end.value
    return new Date(
      Date.UTC(
        d.getUTCFullYear(),
        d.getUTCMonth(),
        d.getUTCDate(),
        d.getUTCHours(),
        d.getUTCMinutes(),
        d.getUTCSeconds(),
        d.getUTCMilliseconds(),
      ),
    )
  })

  const MIN_RANGE_MS = 5 * 60 * 1000
  const MAX_RANGE_MS = 90 * 24 * 60 * 60 * 1000

  function setStartDate(v: Date | string) {
    const d = parseDate(v)
    if (!d) return
    const rounded = roundToFiveMinutes(d)
    // Only proceed if the rounded date is valid
    if (isNaN(rounded.getTime())) return
    start.value = rounded
    // Ensure end is not before start and at least MIN_RANGE_MS after start
    const minEnd = new Date(start.value.getTime() + MIN_RANGE_MS)
    if (end.value.getTime() < minEnd.getTime()) end.value = minEnd
    // Enforce maximum range
    const maxEnd = new Date(start.value.getTime() + MAX_RANGE_MS)
    if (end.value.getTime() > maxEnd.getTime()) end.value = maxEnd
  }

  function setEndDate(v: Date | string) {
    const d = parseDate(v)
    if (!d) return
    const rounded = roundToFiveMinutes(d)
    // Only proceed if the rounded date is valid
    if (isNaN(rounded.getTime())) return
    end.value = rounded
    // Ensure start is not after end and at least MIN_RANGE_MS before end
    const maxStart = new Date(end.value.getTime() - MIN_RANGE_MS)
    if (start.value.getTime() > maxStart.getTime()) start.value = maxStart
    // Enforce maximum range
    const minStart = new Date(end.value.getTime() - MAX_RANGE_MS)
    if (start.value.getTime() < minStart.getTime()) start.value = minStart
  }

  function setRange(nextStart: Date | string, nextEnd: Date | string) {
    const s = parseDate(nextStart)
    const e = parseDate(nextEnd)
    if (!s || !e) return
    const sn = roundToFiveMinutes(s)
    const en = roundToFiveMinutes(e)
    // Normalize ordering and enforce minimum range
    let normStart = sn
    let normEnd = en
    if (sn.getTime() > en.getTime()) {
      // If inverted, anchor by end
      normStart = new Date(en)
      normEnd = new Date(en)
    }
    if (normEnd.getTime() - normStart.getTime() < MIN_RANGE_MS) {
      normEnd = new Date(normStart.getTime() + MIN_RANGE_MS)
    }
    // Enforce maximum range
    if (normEnd.getTime() - normStart.getTime() > MAX_RANGE_MS) {
      normEnd = new Date(normStart.getTime() + MAX_RANGE_MS)
    }
    start.value = normStart
    end.value = normEnd
  }

  function setBucket(value: TimeBucket) {
    const adjusted = adjustBucket(value, availableBuckets.value)
    bucket.value = adjusted
  }

  return {
    start,
    end,
    range,
    startUTC,
    endUTC,
    bucket: computed(() => bucket.value),
    availableBuckets,
    setStartDate,
    setEndDate,
    setRange,
    setBucket,
    suppressUrlUpdates, // Expose suppress flag
    // Expose param keys for consumers that need them
    paramKeys: { start: startKey, end: endKey, bucket: bucketKey },
  }
}
