<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useDateInterval } from './useDateInterval'
import IMask, { type InputMask } from 'imask'
import { CalendarDateRangeIcon } from '@heroicons/vue/24/outline'

type MaybeDate = Date | string | undefined

const props = withDefaults(
  defineProps<{
    defaultStart?: MaybeDate
    defaultEnd?: MaybeDate
    paramNames?: { start?: string; end?: string }
  }>(),
  {},
)

// Hook: URL is source of truth, with optional defaults
const interval = useDateInterval({
  defaultStart: props.defaultStart,
  defaultEnd: props.defaultEnd,
  paramNames: props.paramNames,
})

// Reusable input CSS helpers
const inputBaseClass =
  'border border-gray-300 rounded bg-white px-2 py-1 text-base text-gray-900 font-medium dark:border-gray-700 dark:bg-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-center'

// Helpers to convert between Date and DateTimePicker's model string (MM/DD/YY HH)
function pad2(n: number) {
  return n.toString().padStart(2, '0')
}

// Separate fields (startdate, starttime, enddate, endtime)
const startDate = ref<string>('')
const startTime = ref<string>('')
const endDate = ref<string>('')
const endTime = ref<string>('')

// Input refs for IMask
const startDateEl = ref<HTMLInputElement | null>(null)
const startTimeEl = ref<HTMLInputElement | null>(null)
const endDateEl = ref<HTMLInputElement | null>(null)
const endTimeEl = ref<HTMLInputElement | null>(null)

// Mask instances (refs)
const startDateMaskRef = ref<InputMask | null>(null)
const startTimeMaskRef = ref<InputMask | null>(null)
const endDateMaskRef = ref<InputMask | null>(null)
const endTimeMaskRef = ref<InputMask | null>(null)

function toDateString(d: Date) {
  const mm = pad2(d.getMonth() + 1)
  const dd = pad2(d.getDate())
  const yy = pad2(d.getFullYear() % 100)
  return `${mm}/${dd}/${yy}`
}
function toTimeString(d: Date) {
  const hh = pad2(d.getHours())
  const mi = pad2(d.getMinutes())
  return `${hh}:${mi}`
}

function parseDatePart(s: string) {
  const m = s.match(/^(\d{2})\/(\d{2})\/(\d{2})$/)
  if (!m) return null
  const mm = Math.max(1, Math.min(12, parseInt(m[1], 10)))
  const dd = Math.max(1, Math.min(31, parseInt(m[2], 10)))
  const yy = 2000 + parseInt(m[3], 10)
  const d = new Date(yy, mm - 1, dd)
  if (d.getFullYear() !== yy || d.getMonth() !== mm - 1 || d.getDate() !== dd) return null
  return { yy, mm, dd }
}
function parseTimePart(s: string) {
  const m = s.match(/^(\d{2}):(\d{2})$/)
  if (!m) return null
  const hh = Math.max(0, Math.min(23, parseInt(m[1], 10)))
  const mi = Math.max(0, Math.min(59, parseInt(m[2], 10)))
  return { hh, mi }
}

function updateStartFromFields() {
  const dp = parseDatePart(startDate.value)
  const tp = parseTimePart(startTime.value)
  if (!dp || !tp) return
  const d = new Date(dp.yy, dp.mm - 1, dp.dd, tp.hh, tp.mi, 0, 0)
  interval.setStartDate(d)
}
function updateEndFromFields() {
  const dp = parseDatePart(endDate.value)
  const tp = parseTimePart(endTime.value)
  if (!dp || !tp) return
  const d = new Date(dp.yy, dp.mm - 1, dp.dd, tp.hh, tp.mi, 0, 0)
  interval.setEndDate(d)
}

// Initialize field strings from interval
startDate.value = toDateString(interval.start.value)
startTime.value = toTimeString(interval.start.value)
endDate.value = toDateString(interval.end.value)
endTime.value = toTimeString(interval.end.value)

// Keep fields in sync with URL-driven dates
watch(
  () => interval.start.value,
  (d) => {
    const nextDate = toDateString(d)
    const nextTime = toTimeString(d)
    if (startDate.value !== nextDate) startDate.value = nextDate
    if (startTime.value !== nextTime) startTime.value = nextTime
    if (startDateMaskRef.value && startDateMaskRef.value.value !== nextDate)
      startDateMaskRef.value.value = nextDate
    if (startTimeMaskRef.value && startTimeMaskRef.value.value !== nextTime)
      startTimeMaskRef.value.value = nextTime
  },
)
watch(
  () => interval.end.value,
  (d) => {
    const nextDate = toDateString(d)
    const nextTime = toTimeString(d)
    if (endDate.value !== nextDate) endDate.value = nextDate
    if (endTime.value !== nextTime) endTime.value = nextTime
    if (endDateMaskRef.value && endDateMaskRef.value.value !== nextDate)
      endDateMaskRef.value.value = nextDate
    if (endTimeMaskRef.value && endTimeMaskRef.value.value !== nextTime)
      endTimeMaskRef.value.value = nextTime
  },
)

// Setup IMask on mount
onMounted(() => {
  if (startDateEl.value) {
    const instance = IMask(startDateEl.value, {
      mask: 'MM/DD/YY',
      lazy: true,
      overwrite: true,
      blocks: {
        MM: { mask: IMask.MaskedRange, from: 1, to: 12, maxLength: 2, autofix: 'pad' },
        DD: { mask: IMask.MaskedRange, from: 1, to: 31, maxLength: 2, autofix: 'pad' },
        YY: { mask: IMask.MaskedRange, from: 0, to: 99, maxLength: 2, autofix: 'pad' },
      },
    })
    startDateMaskRef.value = instance
    instance.value = startDate.value
    instance.on('accept', () => {
      startDate.value = instance.value.trimEnd()
      updateStartFromFields()
    })
  }

  if (startTimeEl.value) {
    const instance = IMask(startTimeEl.value, {
      mask: 'HH:mm',
      lazy: true,
      overwrite: true,
      blocks: {
        HH: { mask: IMask.MaskedRange, from: 0, to: 23, maxLength: 2, autofix: 'pad' },
        mm: { mask: IMask.MaskedRange, from: 0, to: 59, maxLength: 2, autofix: 'pad' },
      },
    })
    startTimeMaskRef.value = instance
    instance.value = startTime.value
    instance.on('accept', () => {
      startTime.value = instance.value.trimEnd()
      updateStartFromFields()
    })
  }

  if (endDateEl.value) {
    const instance = IMask(endDateEl.value, {
      mask: 'MM/DD/YY',
      lazy: true,
      overwrite: true,
      blocks: {
        MM: { mask: IMask.MaskedRange, from: 1, to: 12, maxLength: 2, autofix: 'pad' },
        DD: { mask: IMask.MaskedRange, from: 1, to: 31, maxLength: 2, autofix: 'pad' },
        YY: { mask: IMask.MaskedRange, from: 0, to: 99, maxLength: 2, autofix: 'pad' },
      },
    })
    endDateMaskRef.value = instance
    instance.value = endDate.value
    instance.on('accept', () => {
      endDate.value = instance.value.trimEnd()
      updateEndFromFields()
    })
  }

  if (endTimeEl.value) {
    const instance = IMask(endTimeEl.value, {
      mask: 'HH:mm',
      lazy: true,
      overwrite: true,
      blocks: {
        HH: { mask: IMask.MaskedRange, from: 0, to: 23, maxLength: 2, autofix: 'pad' },
        mm: { mask: IMask.MaskedRange, from: 0, to: 59, maxLength: 2, autofix: 'pad' },
      },
    })
    endTimeMaskRef.value = instance
    instance.value = endTime.value
    instance.on('accept', () => {
      endTime.value = instance.value.trimEnd()
      updateEndFromFields()
    })
  }
})

onBeforeUnmount(() => {
  startDateMaskRef.value?.destroy()
  startDateMaskRef.value = null
  startTimeMaskRef.value?.destroy()
  startTimeMaskRef.value = null
  endDateMaskRef.value?.destroy()
  endDateMaskRef.value = null
  endTimeMaskRef.value?.destroy()
  endTimeMaskRef.value = null
})
</script>
<template>
  <div class="inline-flex items-center gap-4">
    <input
      ref="startDateEl"
      :value="startDate"
      placeholder="MM/DD/YY"
      :class="[inputBaseClass, 'w-24']"
      @input="(e: Event) => (startDate = (e.target as HTMLInputElement).value)"
    />
    <input
      ref="startTimeEl"
      :value="startTime"
      placeholder="HH:mm"
      :class="[inputBaseClass, 'w-18']"
      @input="(e: Event) => (startTime = (e.target as HTMLInputElement).value)"
    />

    <input
      ref="endDateEl"
      :value="endDate"
      placeholder="MM/DD/YY"
      :class="[inputBaseClass, 'w-24']"
      @input="(e: Event) => (endDate = (e.target as HTMLInputElement).value)"
    />
    <input
      ref="endTimeEl"
      :value="endTime"
      placeholder="HH:mm"
      :class="[inputBaseClass, 'w-18']"
      @input="(e: Event) => (endTime = (e.target as HTMLInputElement).value)"
    />

    <button type="button" class="text-green-600">
      <CalendarDateRangeIcon class="h-5 w-5" aria-hidden="true" />
    </button>
  </div>
</template>
