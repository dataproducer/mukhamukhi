<script setup lang="ts">
import { ref, computed, watchEffect, watch } from 'vue'
import { PopoverRoot, PopoverTrigger, PopoverContent } from 'radix-vue'
import dayjs from 'dayjs'

// Props
const props = defineProps<{
  maxRange?: number
  minDate?: Date
  maxDate?: Date
  single48h?: boolean // new prop
}>()

const start = defineModel<Date | null>('start')
const end = defineModel<Date | null>('end')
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
})

// Keep calendarMonth in sync with current selection
watch([start, end], ([s, e]) => {
  if (s) calendarMonth.value = dayjs(s)
  else if (e) calendarMonth.value = dayjs(e)
})

const emit = defineEmits<{
  (e: 'change', start: Date, end: Date): void
}>()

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
  if (!start.value || !end.value) return 'Select date range'
  return `${dayjs(start.value).format('MMM D')} – ${dayjs(end.value).format('MMM D, YYYY')}`
})

// Range logic
function selectDate(day: number) {
  const selected = calendarMonth.value.set('date', day).toDate()
  if ((props.minDate && selected < props.minDate) || (props.maxDate && selected > props.maxDate)) {
    return
  }

  if (props.single48h) {
    start.value = selected
    end.value = dayjs(selected).add(24, 'hour').toDate() // now only +24 hours
    isSelectingStart.value = true
    isOpen.value = false
    emit('change', start.value, end.value)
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
      emit('change', start.value, end.value)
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

watchEffect(() => {
  if (!start.value) console.warn('Missing v-model:start')
  if (!end.value) console.warn('Missing v-model:end')
})
</script>

<template>
  <PopoverRoot v-model:open="isOpen">
    <PopoverTrigger as-child>
      <button
        class="w-47 border rounded bg-background px-3 py-2 text-center text-sm text-foreground transition-colors focus:shadow-[0_0_0_1px] focus:shadow-[var(--border)] focus:outline-none"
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
