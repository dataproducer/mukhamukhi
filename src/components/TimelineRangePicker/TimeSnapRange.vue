<script setup lang="ts">
import { ref, watch, onBeforeUnmount } from 'vue'
import dayjs, { type Dayjs, type ManipulateType } from 'dayjs'
import SnapWindow from './SnapWindow.vue'
import TimeSnapTimeline from './TimeSnapTimeline.vue'

const props = withDefaults(
  defineProps<{
    defaultStart?: Date | string
    defaultEnd?: Date | string
    zoneLabels?: string[]
    minHours?: number
  }>(),
  {
    zoneLabels: () => ['1h', '1d', '1w', '1mo'],
    minHours: 2,
  },
)

const emit = defineEmits<{
  'update:start': [Date]
  'update:end': [Date]
  change: [{ start: Date; end: Date }]
}>()

const INTERVAL_MAP: Record<number, { unit: ManipulateType; amount: number }> = {
  1: { unit: 'hour', amount: 1 },
  2: { unit: 'day', amount: 1 },
  3: { unit: 'week', amount: 1 },
  4: { unit: 'month', amount: 1 },
}

const resolveDate = (value?: Date | string | null): Dayjs | null => {
  if (!value) return null
  const parsed = dayjs(value)
  return parsed.isValid() ? parsed : null
}

const resolveEnd = (value?: Date | string) => {
  const parsed = resolveDate(value)
  return (parsed ?? dayjs()).startOf('hour')
}

const resolveStart = (value: Date | string | undefined, endValue: Dayjs) => {
  const parsed = resolveDate(value)?.startOf('hour')
  if (parsed && !parsed.isAfter(endValue)) return parsed
  return endValue.subtract(1, 'day')
}

const currentEnd = resolveEnd(props.defaultEnd)
const currentStart = resolveStart(props.defaultStart, currentEnd)

const start = ref<Date>(currentStart.toDate())
const end = ref<Date>(currentEnd.toDate())

const emitRange = () => {
  emit('update:start', start.value)
  emit('update:end', end.value)
  emit('change', { start: start.value, end: end.value })
}

watch(
  () => props.defaultEnd,
  (next) => {
    const resolvedEnd = resolveEnd(next)
    const resolvedStart = resolveStart(props.defaultStart, resolvedEnd)
    setRange(resolvedStart, resolvedEnd, { anchor: 'end' })
  },
)

watch(
  () => props.defaultStart,
  (next) => {
    if (!next) return
    const parsed = resolveDate(next)
    if (!parsed) return
    const bounded = parsed.startOf('hour')
    const currentEndValue = dayjs(end.value)
    if (bounded.isAfter(currentEndValue)) return
    setRange(bounded, currentEndValue, { anchor: 'end' })
  },
)

const getInterval = (zone: number) => {
  if (zone === 0) return null
  const definition = INTERVAL_MAP[Math.min(Math.abs(zone), props.zoneLabels.length)]
  if (!definition) return null
  const direction = zone > 0 ? 1 : -1
  return {
    unit: definition.unit,
    amount: definition.amount * direction,
  }
}

type Anchor = 'start' | 'end' | 'both'

const setRange = (nextStart: Dayjs, nextEnd: Dayjs, opts?: { anchor?: Anchor }) => {
  const currentStartValue = dayjs(start.value)
  const currentEndValue = dayjs(end.value)
  let normalizedStart = nextStart.startOf('hour')
  let normalizedEnd = nextEnd.startOf('hour')

  if (normalizedEnd.isBefore(normalizedStart)) {
    // If inverted, anchor determines which side to preserve
    if (opts?.anchor === 'start') {
      normalizedEnd = normalizedStart
    } else {
      normalizedStart = normalizedEnd
    }
  }

  // Enforce minimum duration in hours
  const minHours = Math.max(0, props.minHours ?? 0)
  const diffHours = normalizedEnd.diff(normalizedStart, 'hour')
  if (diffHours < minHours) {
    if (opts?.anchor === 'start') {
      normalizedEnd = normalizedStart.add(minHours, 'hour')
    } else {
      // default to anchoring end when moving start or unknown
      normalizedStart = normalizedEnd.subtract(minHours, 'hour')
    }
  }

  const changed =
    !normalizedStart.isSame(currentStartValue) || !normalizedEnd.isSame(currentEndValue)

  if (!changed) return

  start.value = normalizedStart.toDate()
  end.value = normalizedEnd.toDate()
  emitRange()
}

// Periodic updates while a non-zero zone is active
const TICK_MS = 500
const activeZones = ref<{ start: number; end: number }>({ start: 0, end: 0 })
const intervalId = ref<number | null>(null)

const applyZonesOnce = (startZone: number, endZone: number) => {
  const startInterval = getInterval(startZone)
  const endInterval = getInterval(endZone)

  // If both zones are the same non-zero value, shift the whole range
  if (startInterval && endInterval && startZone === endZone) {
    const nextStart = dayjs(start.value).add(startInterval.amount, startInterval.unit)
    const nextEnd = dayjs(end.value).add(endInterval.amount, endInterval.unit)
    setRange(nextStart, nextEnd, { anchor: 'both' })
    return
  }

  let nextStart = dayjs(start.value)
  let nextEnd = dayjs(end.value)
  let anchor: Anchor | undefined

  if (startInterval) {
    nextStart = nextStart.add(startInterval.amount, startInterval.unit)
    anchor = 'end'
  }

  if (endInterval) {
    nextEnd = nextEnd.add(endInterval.amount, endInterval.unit)
    // only set anchor if it wasn't set by startInterval
    if (!anchor) anchor = 'start'
  }

  if (startInterval || endInterval) {
    setRange(nextStart, nextEnd, { anchor })
  }
}

const stopPeriodic = () => {
  if (intervalId.value !== null) {
    window.clearInterval(intervalId.value)
    intervalId.value = null
  }
}

const startPeriodicIfNeeded = () => {
  if (intervalId.value !== null) return
  intervalId.value = window.setInterval(() => {
    const { start, end } = activeZones.value
    if (start === 0 && end === 0) return
    applyZonesOnce(start, end)
  }, TICK_MS)
}

const handleZoneChange = (startZone: number, endZone: number) => {
  // When both zones are zero, stop periodic updates
  if (startZone === 0 && endZone === 0) {
    activeZones.value = { start: 0, end: 0 }
    stopPeriodic()
    return
  }

  // Update active zones and ensure periodic updates are running
  activeZones.value = { start: startZone, end: endZone }
  // Apply immediately on stable selection, then keep ticking
  applyZonesOnce(startZone, endZone)
  startPeriodicIfNeeded()
}

emitRange()

// Cleanup on unmount
onBeforeUnmount(() => {
  stopPeriodic()
})
</script>

<template>
  <div class="relative w-full flex-grow">
    <TimeSnapTimeline :start="start" :end="end" />
    <div class="absolute inset-0 flex items-end">
      <SnapWindow :zone-labels="props.zoneLabels" @zone-change="handleZoneChange" />
    </div>
  </div>
</template>
