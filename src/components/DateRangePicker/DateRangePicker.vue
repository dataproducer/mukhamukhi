<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { PopoverRoot, PopoverTrigger, PopoverContent } from 'radix-vue'
import dayjs from 'dayjs'

// Props
const props = defineProps<{
  maxRange?: number // optional, in days
  initialStart?: Date
  initialEnd?: Date
}>()

const emit = defineEmits<{
  (e: 'change', start: Date, end: Date): void
}>()

// State
const isOpen = ref(false)
const startDate = ref<Date | null>(null)
const endDate = ref<Date | null>(null)
const isSelectingStart = ref(true)
const hoveredDay = ref<number | null>(null)
const calendarMonth = ref(dayjs())

// Calendar Computed
const daysInMonth = computed(() => calendarMonth.value.daysInMonth())
const firstDayOfMonth = computed(() => calendarMonth.value.startOf('month').day())

// Label
const selectedRangeText = computed(() => {
  if (!startDate.value || !endDate.value) return 'Select date range'
  return `${dayjs(startDate.value).format('MMM D')} – ${dayjs(endDate.value).format('MMM D, YYYY')}`
})

// Range logic
function selectDate(day: number) {
  const selected = calendarMonth.value.set('date', day).toDate()

  if (isSelectingStart.value || !startDate.value || endDate.value) {
    startDate.value = selected
    endDate.value = null
    isSelectingStart.value = false
  } else {
    const diff = Math.abs(dayjs(selected).diff(dayjs(startDate.value), 'day')) + 1
    if (!props.maxRange || diff <= props.maxRange) {
      if (selected < startDate.value) {
        endDate.value = startDate.value
        startDate.value = selected
      } else {
        endDate.value = selected
      }
      isSelectingStart.value = true
      isOpen.value = false // closes the popover
      emit('change', startDate.value, endDate.value)
    }
  }
}

function isInRange(day: number) {
  if (!startDate.value || !endDate.value) return false
  const d = calendarMonth.value.set('date', day).toDate()
  return d >= startDate.value && d <= endDate.value
}

function isInHoverPreview(day: number) {
  if (!startDate.value || endDate.value || hoveredDay.value == null) return false

  const from = dayjs(startDate.value)
  const to = calendarMonth.value.set('date', hoveredDay.value)

  const [start, end] = from.isBefore(to) ? [from, to] : [to, from]
  const previewLength = end.diff(start, 'day') + 1

  if (props.maxRange && previewLength > props.maxRange) return false

  const current = calendarMonth.value.set('date', day)
  return current.isAfter(start.subtract(1, 'day')) && current.isBefore(end.add(1, 'day'))
}

// Navigation
function prevMonth() {
  calendarMonth.value = calendarMonth.value.subtract(1, 'month')
}
function nextMonth() {
  calendarMonth.value = calendarMonth.value.add(1, 'month')
}

onMounted(() => {
  if (props.initialStart) startDate.value = props.initialStart
  if (props.initialEnd) {
    endDate.value = props.initialEnd
    isSelectingStart.value = true
  }
})
</script>

<template>
  <PopoverRoot v-model:open="isOpen">
    <PopoverTrigger as-child>
      <button class="w-56 border rounded bg-white px-3 py-2 text-left text-sm">
        {{ selectedRangeText }}
      </button>
    </PopoverTrigger>
    <PopoverContent side="bottom" class="w-72 border rounded bg-white p-4 shadow">
      <!-- Month Navigation -->
      <div class="mb-2 flex items-center justify-between">
        <button @click="prevMonth" class="text-sm font-bold">&lt;</button>
        <span class="text-sm font-medium">{{ calendarMonth.format('MMMM YYYY') }}</span>
        <button @click="nextMonth" class="text-sm font-bold">&gt;</button>
      </div>

      <!-- Weekday Headers -->
      <div class="grid grid-cols-7 mb-1 gap-1 text-center text-sm text-gray-700 font-semibold">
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
          @click="selectDate(day)"
          @mouseenter="hoveredDay = day"
          @mouseleave="hoveredDay = null"
          class="h-8 w-8 flex items-center justify-center rounded text-sm font-medium transition"
          :class="{
            'bg-eos-greenery text-white': isInRange(day),
            'bg-eos-greenery/30 text-gray-800': isInHoverPreview(day),
            'bg-white text-gray-800 hover:bg-gray-100': !isInRange(day) && !isInHoverPreview(day),
          }"
        >
          {{ day }}
        </button>
      </div>
    </PopoverContent>
  </PopoverRoot>
</template>
