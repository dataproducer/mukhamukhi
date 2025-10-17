<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useDateInterval } from './useDateInterval'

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

// Helpers to convert between Date and DateTimePicker's model string (MM/DD/YY HH)
function pad2(n: number) {
  return n.toString().padStart(2, '0')
}
function toModel(d: Date): string {
  const mm = pad2(d.getMonth() + 1)
  const dd = pad2(d.getDate())
  const yy = pad2(d.getFullYear() % 100)
  const hh = pad2(d.getHours())
  return `${mm}/${dd}/${yy} ${hh}`
}
function parseModel(s: string | null): Date | null {
  if (!s) return null
  const m = s.match(/^(\d{2})\/(\d{2})\/(\d{2})\s(\d{2})$/)
  if (!m) return null
  const mm = Math.max(1, Math.min(12, parseInt(m[1], 10)))
  const dd = Math.max(1, Math.min(31, parseInt(m[2], 10)))
  const yy = 2000 + parseInt(m[3], 10)
  const hh = Math.max(0, Math.min(23, parseInt(m[4], 10)))
  const d = new Date(yy, mm - 1, dd, hh, 0, 0, 0)
  // Validate roll-over
  if (d.getFullYear() !== yy || d.getMonth() !== mm - 1 || d.getDate() !== dd) return null
  return d
}

// Two pickers' v-models
const startModel = ref<string | null>(toModel(interval.start.value))
const endModel = ref<string | null>(toModel(interval.end.value))

// Keep models in sync with URL-driven dates
watch(
  () => interval.start.value,
  (d) => {
    const next = toModel(d)
    if (startModel.value !== next) startModel.value = next
  },
)
watch(
  () => interval.end.value,
  (d) => {
    const next = toModel(d)
    if (endModel.value !== next) endModel.value = next
  },
)

// When user changes inputs, update URL via composable
function onStartChange(v: string | null) {
  const d = parseModel(v)
  if (d) interval.setStartDate(d)
}
function onEndChange(v: string | null) {
  const d = parseModel(v)
  if (d) interval.setEndDate(d)
}

// Feed TimeSnapRange from the authoritative start/end
const currentStart = computed(() => interval.start.value)
const currentEnd = computed(() => interval.end.value)

function onRangeChange(payload: { start: Date; end: Date }) {
  interval.setRange(payload.start, payload.end)
}
</script>
<template>
  <div class="w-full flex items-center gap-4">
    <DateTimePicker v-model="startModel" @change="onStartChange" />
    <div class="w-full flex-grow">
      <TimeSnapRange
        :default-start="currentStart"
        :default-end="currentEnd"
        @change="onRangeChange"
      />
    </div>
    <DateTimePicker v-model="endModel" @change="onEndChange" />
  </div>
</template>
