<script setup lang="ts">
import { computed, ref } from 'vue'
import dayjs from 'dayjs'
import SnapHandle from '@/components/TimelineRangePicker/SnapHandle.vue'
import SnapWindow from '@/components/TimelineRangePicker/SnapWindow.vue'
import TimeSnapRange from '@/components/TimelineRangePicker/TimeSnapRange.vue'
import { SNAP_ZONE_WIDTH } from '@/components/TimelineRangePicker/types'
import DateTimePicker from '@/components/DateTimePicker/DateTimePicker.vue'

const SVG_WIDTH = 640
const SVG_HEIGHT = 140
const HANDLE_X = SVG_WIDTH / 2

const zoneLabels = ['1h', '1d', '1w', '1mo']

const handleZone = ref(0)
const windowStartZone = ref(0)
const windowEndZone = ref(0)
const logs = ref<string[]>([])
const rangeStart = ref<Date | null>(null)
const rangeEnd = ref<Date | null>(null)
// Demo state for DateTimePicker
const dt = ref<string>('')

const pushLog = (message: string) => {
  logs.value = [message, ...logs.value].slice(0, 12)
}

const resolveLabel = (zone: number) => {
  if (zone === 0) return 'none'
  const index = Math.abs(zone) - 1
  const base = zoneLabels[index] ?? ''
  const prefix = zone > 0 ? '+' : '-'
  return `${prefix}${base}`
}

const handleActiveLabel = computed(() => resolveLabel(handleZone.value))
const windowStartLabel = computed(() => resolveLabel(windowStartZone.value))
const windowEndLabel = computed(() => resolveLabel(windowEndZone.value))
const windowCombinedLabel = computed(() => {
  if (windowStartZone.value === windowEndZone.value) {
    return resolveLabel(windowStartZone.value)
  }
  const parts = [windowStartLabel.value, windowEndLabel.value].filter(Boolean)
  return parts.length ? parts.join(' → ') : 'none'
})

const formattedRangeStart = computed(() =>
  rangeStart.value ? dayjs(rangeStart.value).format('YYYY-MM-DD HH:mm') : '—',
)
const formattedRangeEnd = computed(() =>
  rangeEnd.value ? dayjs(rangeEnd.value).format('YYYY-MM-DD HH:mm') : '—',
)
const rangeDurationHours = computed(() => {
  if (!rangeStart.value || !rangeEnd.value) return null
  return dayjs(rangeEnd.value).diff(dayjs(rangeStart.value), 'hour')
})
const rangeSummary = computed(() => {
  if (!rangeStart.value || !rangeEnd.value) return 'Interact with the snap range'
  return `${formattedRangeStart.value} → ${formattedRangeEnd.value}`
})

const handleHandleZoneChange = (zone: number) => {
  handleZone.value = zone
  pushLog(`snap-handle -> ${zone}`)
}

const handleWindowZoneChange = (start: number, end: number) => {
  windowStartZone.value = start
  windowEndZone.value = end
  pushLog(`snap-window -> start:${start} end:${end}`)
}

const handleRangeChange = ({ start: nextStart, end: nextEnd }: { start: Date; end: Date }) => {
  rangeStart.value = nextStart
  rangeEnd.value = nextEnd
  const formattedStart = dayjs(nextStart).format('YYYY-MM-DD HH:mm')
  const formattedEnd = dayjs(nextEnd).format('YYYY-MM-DD HH:mm')
  pushLog(`time-range -> ${formattedStart} → ${formattedEnd}`)
}
</script>

<template>
  <div
    class="min-h-screen w-full flex flex-col items-center justify-start gap-8 bg-white p-8 text-gray-900 dark:bg-gray-950 dark:text-gray-100"
  >
    <div class="text-center space-y-2">
      <h1 class="text-2xl font-semibold">Snap Interaction Playground</h1>
      <p class="text-sm text-gray-600 dark:text-gray-400">
        Drag the handle or window to observe emitted snap zones.
      </p>
    </div>

    <div class="flex w-full max-w-3xl flex-col items-stretch gap-4">
      <h2 class="text-xl font-semibold">DateTimePicker (demo)</h2>
      <div class="flex items-center gap-3">
        <DateTimePicker v-model="dt" />
        <span class="text-xs text-gray-600 dark:text-gray-400">v-model:</span>
        <span class="font-mono text-sm">{{ dt || '—' }}</span>
      </div>

      <h2 class="text-xl font-semibold">TimeSnapRange</h2>
      <TimeSnapRange @change="handleRangeChange" />

      <div
        class="grid w-full grid-cols-1 gap-3 rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm dark:border-gray-800 dark:bg-gray-900"
      >
        <div class="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <p class="text-gray-700 font-medium dark:text-gray-300">Current range</p>
          <p class="font-mono text-xs text-gray-700 dark:text-gray-200">{{ rangeSummary }}</p>
        </div>
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div class="flex flex-col gap-1">
            <span class="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400"
              >Start</span
            >
            <span class="font-mono text-sm">{{ formattedRangeStart }}</span>
          </div>
          <div class="flex flex-col gap-1">
            <span class="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400"
              >End</span
            >
            <span class="font-mono text-sm">{{ formattedRangeEnd }}</span>
          </div>
          <div class="flex flex-col gap-1">
            <span class="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400"
              >Duration</span
            >
            <span class="font-mono text-sm">
              {{ typeof rangeDurationHours === 'number' ? `${rangeDurationHours}h` : '—' }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <div
      class="relative rounded-lg bg-gray-50 shadow-sm dark:bg-gray-900"
      :style="{ width: `${SVG_WIDTH}px`, height: `${SVG_HEIGHT}px` }"
    >
      <svg :width="SVG_WIDTH" :height="SVG_HEIGHT" class="absolute inset-0 h-full w-full">
        <line
          x1="0"
          :y1="SVG_HEIGHT / 2"
          :x2="SVG_WIDTH"
          :y2="SVG_HEIGHT / 2"
          stroke="#d1d5db"
          stroke-width="1"
          stroke-dasharray="8,6"
        />
      </svg>

      <div class="absolute inset-0">
        <SnapHandle
          :x="HANDLE_X"
          :height="SVG_HEIGHT"
          :zone-width="SNAP_ZONE_WIDTH"
          :zone-labels="zoneLabels"
          @zone-change="handleHandleZoneChange"
        />
      </div>
    </div>

    <div class="flex w-full max-w-xl flex-col items-center gap-4">
      <h2 class="text-xl font-semibold">SnapWindow</h2>
      <SnapWindow
        :zone-width="SNAP_ZONE_WIDTH"
        :zone-labels="zoneLabels"
        @zone-change="handleWindowZoneChange"
      />
    </div>

    <div class="max-w-md w-full text-sm space-y-3">
      <div class="grid grid-cols-2 gap-3">
        <div>
          <p class="text-gray-700 font-medium dark:text-gray-300">Handle zone</p>
          <p class="text-base font-mono">{{ handleZone }}</p>
        </div>
        <div>
          <p class="text-gray-700 font-medium dark:text-gray-300">Handle label</p>
          <p class="text-base font-mono">{{ handleActiveLabel }}</p>
        </div>
        <div>
          <p class="text-gray-700 font-medium dark:text-gray-300">Window start zone</p>
          <p class="text-base font-mono">{{ windowStartZone }}</p>
        </div>
        <div>
          <p class="text-gray-700 font-medium dark:text-gray-300">Window start label</p>
          <p class="text-base font-mono">{{ windowStartLabel }}</p>
        </div>
        <div>
          <p class="text-gray-700 font-medium dark:text-gray-300">Window end zone</p>
          <p class="text-base font-mono">{{ windowEndZone }}</p>
        </div>
        <div>
          <p class="text-gray-700 font-medium dark:text-gray-300">Window end label</p>
          <p class="text-base font-mono">{{ windowEndLabel }}</p>
        </div>
        <div>
          <p class="text-gray-700 font-medium dark:text-gray-300">Window combined</p>
          <p class="text-base font-mono">{{ windowCombinedLabel }}</p>
        </div>
      </div>

      <div>
        <p class="text-gray-700 font-medium dark:text-gray-300">Event log</p>
        <ul class="mt-2 rounded-md bg-gray-100 p-3 text-xs font-mono space-y-1 dark:bg-gray-900/70">
          <li v-if="!logs.length" class="text-gray-500 dark:text-gray-400">
            Interact with the handle to see emitted events.
          </li>
          <li v-for="(entry, index) in logs" :key="index">{{ entry }}</li>
        </ul>
      </div>
    </div>
  </div>
</template>
