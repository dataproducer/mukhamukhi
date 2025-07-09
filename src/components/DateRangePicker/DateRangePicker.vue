<script setup lang="ts">
import { ref, computed, watchEffect, watch, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { PopoverRoot, PopoverTrigger, PopoverContent } from 'radix-vue'
import dayjs from 'dayjs'

// Props
const props = defineProps<{
  maxRange?: number
  minDate?: Date
  maxDate?: Date
  oneClickSelect?: boolean // new prop
}>()

const route = useRoute()
const router = useRouter()

function parseDate(val: unknown): Date | null {
  if (typeof val === 'string') {
    // Expecting YYYY-MM-DD stored in local time
    const parsed = dayjs(val, 'YYYY-MM-DD', true)
    if (parsed.isValid()) return parsed.toDate()

    // Fallback for ISO strings or other formats
    const fallback = dayjs(val)
    return fallback.isValid() ? fallback.toDate() : null
  }
  return null
}

// Default to last 7 days if params are missing
const defaultEnd = new Date()
const defaultStart = new Date(defaultEnd)
defaultStart.setDate(defaultEnd.getDate() - 6)

const start = ref<Date | null>(parseDate(route.query.start) || defaultStart)
const end = ref<Date | null>(parseDate(route.query.end) || defaultEnd)

// Clamp start and end to minDate/maxDate if needed, and keep logical order
watchEffect(() => {
  // Clamp start and end to minDate/maxDate
  if (start.value && props.minDate && start.value < props.minDate) {
    start.value = props.minDate
  }
  if (end.value && props.maxDate && end.value > props.maxDate) {
    end.value = props.maxDate
  }
  if (start.value && props.maxDate && start.value > props.maxDate) {
    start.value = props.maxDate
  }
  if (end.value && props.minDate && end.value < props.minDate) {
    end.value = props.minDate
  }
  // Ensure start is not after end
  if (start.value && end.value && start.value > end.value) {
    start.value = end.value
  }

  // Clamp by maxRange if provided
  if (props.maxRange && start.value) {
    // If end is missing or exceeds the allowed range, adjust it
    const maxEnd =
      props.maxRange === 1
        ? dayjs(start.value) // same day
        : props.oneClickSelect
          ? dayjs(start.value).add(24, 'hour')
          : dayjs(start.value)
              .add(props.maxRange - 1, 'day')
              .endOf('day')

    if (!end.value || dayjs(end.value).isAfter(maxEnd)) {
      end.value = maxEnd.toDate()
    }
  }
})

function toDateParam(d: Date | null): string {
  return d ? d.toISOString().slice(0, 10) : ''
}

// Ensure "start" and "end" are always present in the URL once the component mounts
nextTick(() => {
  if (!route.query.start || !route.query.end) {
    const newQuery = { ...route.query }
    newQuery.start = toDateParam(start.value)
    newQuery.end = toDateParam(end.value)
    router.replace({ query: newQuery })
  }
})

// Keep query params in sync with local refs
watch([start, end], ([s, e]) => {
  const newQuery = { ...route.query, start: toDateParam(s), end: toDateParam(e) }
  router.replace({ query: newQuery })
})

// React to external changes in the query params
watch(
  () => [route.query.start, route.query.end],
  ([qs, qe]) => {
    const parsedStart = parseDate(qs)
    const parsedEnd = parseDate(qe)
    if (parsedStart && (!start.value || parsedStart.getTime() !== start.value.getTime())) {
      start.value = parsedStart
    }
    if (parsedEnd && (!end.value || parsedEnd.getTime() !== end.value.getTime())) {
      end.value = parsedEnd
    }
  },
)

// Keep calendarMonth in sync with current selection
watch([start, end], ([s, e]) => {
  if (s) calendarMonth.value = dayjs(s)
  else if (e) calendarMonth.value = dayjs(e)
})

// State
const isOpen = ref(false)
const isSelectingStart = ref(true)
const hoveredDay = ref<number | null>(null)
const calendarMonth = ref(dayjs())

// Calendar Computed
const daysInMonth = computed(() => calendarMonth.value.daysInMonth())
const firstDayOfMonth = computed(() => calendarMonth.value.startOf('month').day())

// Label
const selectedRangeText = computed(() => {
  if (!start.value) return 'Select date'

  // If the component is limited to selecting a single day, show only that day
  if (props.maxRange === 1) {
    return dayjs(start.value).format('MMM D, YYYY')
  }

  // Fall-back to the range representation
  if (!end.value) return dayjs(start.value).format('MMM D, YYYY')

  return `${dayjs(start.value).format('MMM D')} – ${dayjs(end.value).format('MMM D, YYYY')}`
})

// Range logic
function selectDate(day: number) {
  const selected = calendarMonth.value.set('date', day).toDate()
  if ((props.minDate && selected < props.minDate) || (props.maxDate && selected > props.maxDate)) {
    return
  }

  if (props.oneClickSelect) {
    start.value = selected
    // If only a single day is allowed, keep start and end on the same date
    if (props.maxRange === 1) {
      end.value = selected
    } else {
      end.value = dayjs(selected).add(24, 'hour').toDate()
    }
    isSelectingStart.value = true
    isOpen.value = false
    return
  }

  if (isSelectingStart.value || !start.value || end.value) {
    start.value = selected
    end.value = null
    isSelectingStart.value = false
  } else {
    const diff = Math.abs(dayjs(selected).diff(dayjs(start.value), 'day')) + 1
    if (!props.maxRange || diff <= props.maxRange) {
      if (selected < start.value) {
        end.value = start.value
        start.value = selected
      } else {
        end.value = selected
      }
      isSelectingStart.value = true
      isOpen.value = false // closes the popover
    }
  }
}

function isInRange(day: number) {
  if (!start.value || !end.value) return false
  const d = calendarMonth.value.set('date', day).toDate()
  return d >= start.value && d <= end.value
}

function isInHoverPreview(day: number) {
  if (!start.value || end.value || hoveredDay.value == null) return false

  const from = dayjs(start.value)
  const to = calendarMonth.value.set('date', hoveredDay.value)

  const [startD, endD] = from.isBefore(to) ? [from, to] : [to, from]
  const previewLength = endD.diff(startD, 'day') + 1

  if (props.maxRange && previewLength > props.maxRange) return false

  const current = calendarMonth.value.set('date', day)
  return current.isAfter(startD.subtract(1, 'day')) && current.isBefore(endD.add(1, 'day'))
}

function isDisabled(day: number) {
  const date = calendarMonth.value.set('date', day).toDate()
  return (props.minDate && date < props.minDate) || (props.maxDate && date > props.maxDate)
}

// Navigation
function prevMonth() {
  calendarMonth.value = calendarMonth.value.subtract(1, 'month')
}
function nextMonth() {
  calendarMonth.value = calendarMonth.value.add(1, 'month')
}

// onMounted(() => {
//   if (props.initialStart) start.value = props.initialStart
//   if (props.initialEnd) {
//     end.value = props.initialEnd
//     isSelectingStart.value = true
//   }
// })
</script>

<template>
  <PopoverRoot v-model:open="isOpen">
    <PopoverTrigger as-child>
      <button
        class="bordered w-47 rounded bg-background px-3 py-2 text-center text-sm text-foreground transition-colors focus:shadow-[0_0_0_1px] focus:shadow-[var(--border)] focus:outline-none"
      >
        {{ selectedRangeText }}
      </button>
    </PopoverTrigger>
    <PopoverContent
      side="bottom"
      class="w-72 border rounded bg-background p-4 text-foreground shadow"
    >
      <!-- Month Navigation -->
      <div class="mb-2 flex items-center justify-between bg-background">
        <button @click="prevMonth" class="text-sm text-foreground font-bold">
          <ChevronIcon class="h-3 w-3 -rotate-90" />
        </button>
        <span class="font-medium">{{ calendarMonth.format('MMMM YYYY') }}</span>
        <button @click="nextMonth" class="text-sm text-foreground font-bold">
          <ChevronIcon class="h-3 w-3 rotate-90" />
        </button>
      </div>

      <!-- Weekday Headers -->
      <div class="grid grid-cols-7 mb-1 gap-1 text-center text-sm text-foreground font-semibold">
        <span v-for="d in ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']" :key="d">{{ d }}</span>
      </div>

      <!-- Calendar Days -->
      <div class="grid grid-cols-7 gap-1 text-center">
        <!-- Blank days before month starts -->
        <div v-for="i in firstDayOfMonth" :key="'pad-' + i" class="select-none" />

        <!-- Days -->
        <button
          v-for="day in daysInMonth"
          :key="day"
          :disabled="isDisabled(day)"
          @click="selectDate(day)"
          @mouseenter="hoveredDay = isDisabled(day) ? null : day"
          @mouseleave="hoveredDay = null"
          class="h-8 w-8 flex items-center justify-center rounded text-sm font-medium transition"
          :class="{
            'bg-eos-greenery text-white': isInRange(day),
            'bg-eos-greenery/30 text-gray-800 dark:text-gray-100': isInHoverPreview(day),
            'bg-background text-foreground hover:bg-gray-100 dark:hover:bg-gray-800':
              !isInRange(day) && !isInHoverPreview(day) && !isDisabled(day),
            'text-gray-300 cursor-not-allowed bg-background': isDisabled(day),
          }"
        >
          {{ day }}
        </button>
      </div>
    </PopoverContent>
  </PopoverRoot>
</template>
