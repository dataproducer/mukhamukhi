<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import dayjs, { type Dayjs, type ManipulateType } from 'dayjs'
import SnapWindow from './SnapWindow.vue'

const props = withDefaults(
  defineProps<{
    defaultStart?: Date | string
    defaultEnd?: Date | string
    zoneLabels?: string[]
  }>(),
  {
    zoneLabels: () => ['1h', '1d', '1w', '1mo'],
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
    setRange(resolvedStart, resolvedEnd)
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
    setRange(bounded, currentEndValue)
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

const setRange = (nextStart: Dayjs, nextEnd: Dayjs) => {
  const currentStartValue = dayjs(start.value)
  const currentEndValue = dayjs(end.value)
  const normalizedStart = nextStart.startOf('hour')
  const normalizedEnd = nextEnd.startOf('hour')

  if (normalizedEnd.isBefore(normalizedStart)) {
    return
  }

  const changed =
    !normalizedStart.isSame(currentStartValue) || !normalizedEnd.isSame(currentEndValue)

  if (!changed) return

  start.value = normalizedStart.toDate()
  end.value = normalizedEnd.toDate()
  emitRange()
}

const handleShiftRange = (zone: number) => {
  const interval = getInterval(zone)
  if (!interval) return
  const nextStart = dayjs(start.value).add(interval.amount, interval.unit)
  const nextEnd = dayjs(end.value).add(interval.amount, interval.unit)
  setRange(nextStart, nextEnd)
}

const handleStartZoneChange = (zone: number) => {
  if (zone === 0) return
  const interval = getInterval(zone)
  if (!interval) return
  const anchor = dayjs(end.value)
  let nextStart = anchor.add(interval.amount, interval.unit).startOf('hour')
  if (nextStart.isAfter(anchor)) {
    nextStart = anchor
  }
  setRange(nextStart, anchor)
}

const handleEndZoneChange = (zone: number) => {
  if (zone === 0) return
  const interval = getInterval(zone)
  if (!interval) return
  const anchor = dayjs(start.value)
  let nextEnd = anchor.add(interval.amount, interval.unit).startOf('hour')
  if (nextEnd.isBefore(anchor)) {
    nextEnd = anchor
  }
  setRange(anchor, nextEnd)
}

const handleZoneChange = (startZone: number, endZone: number) => {
  if (startZone !== 0 && startZone === endZone) {
    handleShiftRange(startZone)
    return
  }

  const startChanged = startZone !== 0
  const endChanged = endZone !== 0

  if (startChanged) handleStartZoneChange(startZone)
  if (endChanged) handleEndZoneChange(endZone)
}

const formattedStart = computed(() => dayjs(start.value).format('YYYY-MM-DD HH:mm'))
const formattedEnd = computed(() => dayjs(end.value).format('YYYY-MM-DD HH:mm'))
const durationHours = computed(() => dayjs(end.value).diff(dayjs(start.value), 'hour'))

emitRange()
</script>

<template>
  <div class="flex w-full flex-col gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
    <div class="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
      <div class="flex flex-col gap-1">
        <span class="text-xs uppercase tracking-wide text-slate-500">Start</span>
        <span class="font-mono text-sm text-slate-900">{{ formattedStart }}</span>
      </div>
      <div class="flex flex-col gap-1">
        <span class="text-xs uppercase tracking-wide text-slate-500">End</span>
        <span class="font-mono text-sm text-slate-900">{{ formattedEnd }}</span>
      </div>
      <div class="flex flex-col gap-1 text-right">
        <span class="text-xs uppercase tracking-wide text-slate-500">Duration</span>
        <span class="font-mono text-sm text-slate-900">{{ durationHours }}h</span>
      </div>
    </div>

    <SnapWindow :zone-labels="props.zoneLabels" @zone-change="handleZoneChange" />
  </div>
</template>
