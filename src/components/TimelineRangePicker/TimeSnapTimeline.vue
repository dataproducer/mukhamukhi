<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import dayjs, { type Dayjs } from 'dayjs'

const props = withDefaults(
  defineProps<{
    start: Date | string
    end: Date | string
    showLabels?: boolean
  }>(),
  {
    showLabels: true,
  },
)

const containerRef = ref<HTMLElement | null>(null)
const width = ref(0)
let ro: ResizeObserver | null = null

// Constants
const EDGE_PADDING_PX = 100
const MIN_TICK_GAP_PX = 35

const startTime = computed(() => dayjs(props.start))
const endTime = computed(() => dayjs(props.end))

// Calculate the duration in hours
const durationHours = computed(() => {
  return endTime.value.diff(startTime.value, 'hour', true)
})

// Track the previous interval to detect if it changed
const previousInterval = ref<number | null>(null)

interface TickData {
  x: number
  time: Dayjs
  label: string
  isEdge: boolean
  isMidnight: boolean
}

const tickCalculations = computed(() => {
  const w = width.value
  if (w === 0) return { ticks: [] as TickData[], hourInterval: 0 }

  // a) Start tick at 100px left (represents start date)
  const startTickX = EDGE_PADDING_PX

  // Calculate where the end time would fall naturally
  const endTickX = w - EDGE_PADDING_PX

  // c) Calculate space between start tick position and end tick position
  const availableSpace = endTickX - startTickX

  if (availableSpace <= 0) return { ticks: [] as TickData[], hourInterval: 0 }

  // d) Divide by minimum gap to get max number of steps (floor)
  const maxSteps = Math.floor(availableSpace / MIN_TICK_GAP_PX)

  if (maxSteps <= 0) return { ticks: [] as TickData[], hourInterval: 0 }

  // e) Divide duration by max steps to get hour interval (ceil)
  const hourInterval = Math.ceil(durationHours.value / maxSteps)

  // f) Calculate pixels per hour - this gives us consistent spacing
  const pxPerHour = availableSpace / durationHours.value

  // Format time for labels and check if midnight
  const formatLabel = (time: Dayjs) => {
    const isMidnight = time.hour() === 0 && time.minute() === 0
    return {
      label: isMidnight ? time.format('MMM D') : time.format('HH:mm'),
      isMidnight,
    }
  }

  const ticks: TickData[] = []

  // Start with the start time at 100px from left (fixed)
  const startFormatted = formatLabel(startTime.value)
  ticks.push({
    x: startTickX,
    time: startTime.value,
    label: startFormatted.label,
    isEdge: true,
    isMidnight: startFormatted.isMidnight,
  })

  // g) Generate ticks at regular hour intervals
  // Go backwards from start into left padding
  let backwardCount = 1
  while (true) {
    const backwardTime = startTime.value.subtract(backwardCount * hourInterval, 'hour')
    const tickX = startTickX - backwardCount * hourInterval * pxPerHour
    if (tickX < 0) break

    const formatted = formatLabel(backwardTime)
    ticks.push({
      x: tickX,
      time: backwardTime,
      label: formatted.label,
      isEdge: false,
      isMidnight: formatted.isMidnight,
    })

    backwardCount++
  }

  // Go forwards from start through the entire timeline
  let forwardCount = 1
  while (true) {
    const forwardTime = startTime.value.add(forwardCount * hourInterval, 'hour')
    const tickX = startTickX + forwardCount * hourInterval * pxPerHour

    // Stop if we're beyond the visible area
    if (tickX > w) break

    const formatted = formatLabel(forwardTime)
    ticks.push({
      x: tickX,
      time: forwardTime,
      label: formatted.label,
      isEdge: false,
      isMidnight: formatted.isMidnight,
    })

    forwardCount++
  }

  // Sort by x position for rendering
  ticks.sort((a, b) => a.x - b.x)

  return { ticks, hourInterval }
})

const ticks = computed(() => tickCalculations.value.ticks)

// h & i) Track if interval changed for recalculation
watch(
  () => tickCalculations.value.hourInterval,
  (newInterval, oldInterval) => {
    if (oldInterval !== null && newInterval !== oldInterval) {
      // Interval changed - full recalculation happens automatically via computed
      previousInterval.value = newInterval
    }
  },
)

const measure = () => {
  const el = containerRef.value
  if (!el) return
  width.value = Math.round(el.clientWidth)
}

onMounted(() => {
  measure()
  if (typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(() => measure())
    if (containerRef.value) ro.observe(containerRef.value)
  }
})

onBeforeUnmount(() => {
  ro?.disconnect()
  ro = null
})

watch([() => props.start, () => props.end], () => {
  measure()
})
</script>

<template>
  <div
    ref="containerRef"
    class="relative h-12 w-full select-none overflow-hidden rounded bg-slate-50"
  >
    <div class="absolute inset-0">
      <!-- Tick lines -->
      <div class="absolute inset-y-0 left-0 right-0">
        <div class="relative h-full w-full">
          <div
            v-for="(tick, i) in ticks"
            :key="`tick-${i}`"
            class="absolute bottom-0 top-5 -translate-x-1/2"
            :class="tick.isEdge ? 'border-l-2 border-slate-400' : 'border-l border-slate-300'"
            :style="{ left: `${tick.x}px` }"
          ></div>
        </div>
      </div>

      <!-- Labels -->
      <div v-if="showLabels" class="absolute left-0 right-0 top-0 h-5">
        <div class="relative h-full w-full text-[10px] text-slate-600 leading-5">
          <div
            v-for="(tick, i) in ticks"
            :key="`label-${i}`"
            class="absolute whitespace-nowrap -translate-x-1/2"
            :class="{ 'font-bold': tick.isEdge || tick.isMidnight }"
            :style="{ left: `${tick.x}px` }"
          >
            {{ tick.label }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
