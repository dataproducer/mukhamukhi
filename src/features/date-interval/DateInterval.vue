<script setup lang="ts">
import { ref, watch, nextTick, computed } from 'vue'
import { useDateInterval } from './useDateInterval'
import { CalendarDateRangeIcon } from '@heroicons/vue/24/outline'
import { PopoverRoot, PopoverTrigger, PopoverContent, PopoverPortal } from 'radix-vue'
import dayjs from 'dayjs'

// Hook: URL is source of truth
const interval = useDateInterval()

// Calendar popover state
const isCalendarOpen = ref(false)

// Root/container ref (for focus management)
const rootEl = ref<HTMLElement | null>(null)

// Suppress auto-open while the user is typing inside inputs
const suppressOpenDueToTyping = ref(false)
let clearTypingSuppressionTimer: ReturnType<typeof setTimeout> | null = null

// Debounce timer for manual input
let manualInputDebounceTimer: ReturnType<typeof setTimeout> | null = null
const MANUAL_INPUT_DEBOUNCE_MS = 500

// Individual input refs for start date
const startMonth = ref<HTMLInputElement | null>(null)
const startDay = ref<HTMLInputElement | null>(null)
const startYear = ref<HTMLInputElement | null>(null)
const startHour = ref<HTMLInputElement | null>(null)
const startMinute = ref<HTMLInputElement | null>(null)

// Individual input refs for end date
const endMonth = ref<HTMLInputElement | null>(null)
const endDay = ref<HTMLInputElement | null>(null)
const endYear = ref<HTMLInputElement | null>(null)
const endHour = ref<HTMLInputElement | null>(null)
const endMinute = ref<HTMLInputElement | null>(null)

// Individual field values for start
const startMonthVal = ref<string>('')
const startDayVal = ref<string>('')
const startYearVal = ref<string>('')
const startHourVal = ref<string>('')
const startMinuteVal = ref<string>('')

// Individual field values for end
const endMonthVal = ref<string>('')
const endDayVal = ref<string>('')
const endYearVal = ref<string>('')
const endHourVal = ref<string>('')
const endMinuteVal = ref<string>('')

// Helper to pad with zeros
function pad2(n: number): string {
  return n.toString().padStart(2, '0')
}

// Parse field values to Date
function parseFields(
  month: string,
  day: string,
  year: string,
  hour: string,
  minute: string,
): Date | null {
  const mm = parseInt(month, 10)
  const dd = parseInt(day, 10)
  const yy = parseInt(year, 10)
  const hh = parseInt(hour, 10)
  const mi = parseInt(minute, 10)

  if (isNaN(mm) || isNaN(dd) || isNaN(yy) || isNaN(hh) || isNaN(mi)) {
    return null
  }

  if (mm < 1 || mm > 12 || dd < 1 || dd > 31 || hh < 0 || hh > 23 || mi < 0 || mi > 59) {
    return null
  }

  const fullYear = 2000 + yy
  const d = new Date(fullYear, mm - 1, dd, hh, mi)

  // Validate date
  if (
    d.getFullYear() !== fullYear ||
    d.getMonth() !== mm - 1 ||
    d.getDate() !== dd ||
    isNaN(d.getTime())
  ) {
    return null
  }

  return d
}

// Debounced update function for manual input
function debouncedUpdateStartFromFields() {
  // Clear existing timer
  if (manualInputDebounceTimer) {
    clearTimeout(manualInputDebounceTimer)
  }

  // If popover is open, don't update yet
  if (isCalendarOpen.value) {
    return
  }

  // Debounce the update
  manualInputDebounceTimer = setTimeout(() => {
    updateStartFromFields()
    manualInputDebounceTimer = null
  }, MANUAL_INPUT_DEBOUNCE_MS)
}

// Update DateInterval from start fields
function updateStartFromFields() {
  const d = parseFields(
    startMonthVal.value,
    startDayVal.value,
    startYearVal.value,
    startHourVal.value,
    startMinuteVal.value,
  )
  if (d) {
    // Store the expected values before updating
    const expectedHour = pad2(d.getHours())
    const expectedMinute = pad2(d.getMinutes())

    isUpdatingFromFields.value = true
    const formatted = `${pad2(d.getMonth() + 1)}/${pad2(d.getDate())}/${pad2(d.getFullYear() % 100)} ${expectedHour}:${expectedMinute}`
    interval.setStartDate(formatted)
    // After updating, sync the rounded value back to show what was actually set
    // Use nextTick to ensure the composable has processed the update
    nextTick(() => {
      const roundedDate = interval.start.value
      const roundedHour = pad2(roundedDate.getHours())
      const roundedMinute = pad2(roundedDate.getMinutes())

      // Only sync if the rounded date is different from what we expected
      // This prevents unnecessary overwrites when the value didn't actually change
      if (roundedHour !== expectedHour || roundedMinute !== expectedMinute) {
        syncStartFromDate(roundedDate)
      }
      // Use another nextTick to ensure the sync has completed before resetting the flag
      nextTick(() => {
        isUpdatingFromFields.value = false
      })
    })
  } else {
    // If parsing failed, don't update and keep isUpdatingFromFields false
    isUpdatingFromFields.value = false
  }
}

// Debounced update function for manual input
function debouncedUpdateEndFromFields() {
  // Clear existing timer
  if (manualInputDebounceTimer) {
    clearTimeout(manualInputDebounceTimer)
  }

  // If popover is open, don't update yet
  if (isCalendarOpen.value) {
    return
  }

  // Debounce the update
  manualInputDebounceTimer = setTimeout(() => {
    updateEndFromFields()
    manualInputDebounceTimer = null
  }, MANUAL_INPUT_DEBOUNCE_MS)
}

// Update DateInterval from end fields
function updateEndFromFields() {
  const d = parseFields(
    endMonthVal.value,
    endDayVal.value,
    endYearVal.value,
    endHourVal.value,
    endMinuteVal.value,
  )
  if (d) {
    // Store the expected values before updating
    const expectedHour = pad2(d.getHours())
    const expectedMinute = pad2(d.getMinutes())

    isUpdatingFromFields.value = true
    const formatted = `${pad2(d.getMonth() + 1)}/${pad2(d.getDate())}/${pad2(d.getFullYear() % 100)} ${expectedHour}:${expectedMinute}`
    interval.setEndDate(formatted)
    // After updating, sync the rounded value back to show what was actually set
    // Use nextTick to ensure the composable has processed the update
    nextTick(() => {
      const roundedDate = interval.end.value
      const roundedHour = pad2(roundedDate.getHours())
      const roundedMinute = pad2(roundedDate.getMinutes())

      // Only sync if the rounded date is different from what we expected
      // This prevents unnecessary overwrites when the value didn't actually change
      if (roundedHour !== expectedHour || roundedMinute !== expectedMinute) {
        syncEndFromDate(roundedDate)
      }
      // Use another nextTick to ensure the sync has completed before resetting the flag
      nextTick(() => {
        isUpdatingFromFields.value = false
      })
    })
  } else {
    // If parsing failed, don't update and keep isUpdatingFromFields false
    isUpdatingFromFields.value = false
  }
}

// Sync fields from Date
function syncStartFromDate(d: Date) {
  startMonthVal.value = pad2(d.getMonth() + 1)
  startDayVal.value = pad2(d.getDate())
  startYearVal.value = pad2(d.getFullYear() % 100)
  startHourVal.value = pad2(d.getHours())
  startMinuteVal.value = pad2(d.getMinutes())
}

function syncEndFromDate(d: Date) {
  endMonthVal.value = pad2(d.getMonth() + 1)
  endDayVal.value = pad2(d.getDate())
  endYearVal.value = pad2(d.getFullYear() % 100)
  endHourVal.value = pad2(d.getHours())
  endMinuteVal.value = pad2(d.getMinutes())
}

// Initialize fields
syncStartFromDate(interval.start.value)
syncEndFromDate(interval.end.value)

// Track if we're updating from user input to prevent watch loops
const isUpdatingFromFields = ref(false)

// Helper to check if a date matches the current field values (considering rounding)
function matchesFields(
  d: Date,
  monthVal: string,
  dayVal: string,
  yearVal: string,
  hourVal: string,
  minuteVal: string,
): boolean {
  // If we're currently updating from fields, don't sync
  if (isUpdatingFromFields.value) {
    return true
  }

  const dMonth = pad2(d.getMonth() + 1)
  const dDay = pad2(d.getDate())
  const dYear = pad2(d.getFullYear() % 100)
  const dHour = pad2(d.getHours())
  const dMinute = pad2(d.getMinutes())

  // Check if all fields match (allowing for single-digit values that should match when padded)
  const monthMatch = monthVal === dMonth || monthVal.padStart(2, '0') === dMonth
  const dayMatch = dayVal === dDay || dayVal.padStart(2, '0') === dDay
  const yearMatch = yearVal === dYear || yearVal.padStart(2, '0') === dYear
  const hourMatch = hourVal === dHour || hourVal.padStart(2, '0') === dHour
  const minuteMatch = minuteVal === dMinute || minuteVal.padStart(2, '0') === dMinute

  return monthMatch && dayMatch && yearMatch && hourMatch && minuteMatch
}

// Watch for URL-driven date changes, but only sync if values actually differ
watch(
  () => interval.start.value,
  (d) => {
    // Don't overwrite user input while typing
    if (suppressOpenDueToTyping.value) return
    // Only sync if the date doesn't match what's currently in the fields
    // This prevents overwriting user input when the date is just rounded
    if (
      !matchesFields(
        d,
        startMonthVal.value,
        startDayVal.value,
        startYearVal.value,
        startHourVal.value,
        startMinuteVal.value,
      )
    ) {
      syncStartFromDate(d)
    }
  },
)

watch(
  () => interval.end.value,
  (d) => {
    // Don't overwrite user input while typing
    if (suppressOpenDueToTyping.value) return
    // Only sync if the date doesn't match what's currently in the fields
    if (
      !matchesFields(
        d,
        endMonthVal.value,
        endDayVal.value,
        endYearVal.value,
        endHourVal.value,
        endMinuteVal.value,
      )
    ) {
      syncEndFromDate(d)
    }
  },
)

// Start date fields array
const startFields = [startMonth, startDay, startYear, startHour, startMinute]
const startValues = [startMonthVal, startDayVal, startYearVal, startHourVal, startMinuteVal]

// End date fields array
const endFields = [endMonth, endDay, endYear, endHour, endMinute]
const endValues = [endMonthVal, endDayVal, endYearVal, endHourVal, endMinuteVal]

// Input field class
const fieldClass =
  'w-5 h-8 border-0 bg-transparent  text-base text-gray-900 font-medium dark:text-white focus:outline-none focus:ring-0 text-center'

// Wrapper class for the combined input
const wrapperClass =
  'min-w-[216px] h-9 px-2  gap-2 flex items-center border border-gray-300 rounded bg-white  text-base dark:border-gray-500 dark:bg-gray-900 focus-within:outline-none focus-within:ring-2 focus-within:ring-blue-500'

// Handle input and auto-advance
function handleInput(
  e: Event,
  currentField: number,
  fields: typeof startFields,
  values: typeof startValues,
) {
  const target = e.target as HTMLInputElement
  let value = target.value.replace(/\D/g, '') // Only digits

  // Limit to 2 digits
  if (value.length > 2) {
    value = value.slice(0, 2)
    // Auto-advance if 3rd digit was typed (value is already at max length)
    if (currentField < fields.length - 1) {
      const nextField = fields[currentField + 1].value
      if (nextField) {
        nextField.focus()
        nextField.select()
      }
    }
  }

  // Update the value
  values[currentField].value = value
  target.value = value

  // Don't update date while typing - only update on blur or when field is complete
  // This prevents the watch from interfering with user input
}

// Handle blur to pad with leading zeros and update date
function handleBlur(
  currentField: number,
  fields: typeof startFields,
  values: typeof startValues,
  updateFn: () => void,
) {
  const value = values[currentField].value
  if (value && value.length === 1) {
    // Pad with leading zero
    values[currentField].value = value.padStart(2, '0')
    // Update the input element
    const field = fields[currentField].value
    if (field) {
      field.value = values[currentField].value
    }
  }
  // Always update date on blur (but debounced if popover is closed)
  updateFn()
}

// Handle keydown for navigation
function handleKeyDown(e: KeyboardEvent, currentField: number, fields: typeof startFields) {
  const target = e.target as HTMLInputElement

  if (e.key === 'ArrowLeft' && currentField > 0) {
    e.preventDefault()
    const prevField = fields[currentField - 1].value
    if (prevField) {
      prevField.focus()
      prevField.select()
    }
  } else if (e.key === 'ArrowRight' && currentField < fields.length - 1) {
    e.preventDefault()
    const nextField = fields[currentField + 1].value
    if (nextField) {
      nextField.focus()
      nextField.select()
    }
  } else if (e.key === 'Backspace' && target.value === '' && currentField > 0) {
    e.preventDefault()
    const prevField = fields[currentField - 1].value
    if (prevField) {
      prevField.focus()
      prevField.value = ''
      prevField.select()
    }
  }
}

// Calendar range picker state
const calendarMonth = ref(dayjs(interval.start.value))
const isSelectingStart = ref(true)
const hoveredDay = ref<number | null>(null)

// Calendar computed
const daysInMonth = computed(() => calendarMonth.value.daysInMonth())
const firstDayOfMonth = computed(() => calendarMonth.value.startOf('month').day())

// Calendar navigation
function prevMonth() {
  calendarMonth.value = calendarMonth.value.subtract(1, 'month')
}
function nextMonth() {
  calendarMonth.value = calendarMonth.value.add(1, 'month')
}

// Calendar date selection
function selectDate(day: number) {
  const selected = calendarMonth.value.set('date', day).toDate()

  if (isSelectingStart.value || !interval.start.value || !interval.end.value) {
    // Set start date - default to 00:00
    const newStart = new Date(selected.getFullYear(), selected.getMonth(), selected.getDate(), 0, 0)

    // If both dates are already selected, reset end date to match start (clearing end selection)
    if (interval.start.value && interval.end.value) {
      // Reset end date to same as start date, effectively clearing the end selection
      const newEnd = new Date(newStart)
      newEnd.setHours(23, 59, 0, 0)
      interval.setRange(newStart, newEnd)
    } else {
      interval.setStartDate(newStart)
    }
    isSelectingStart.value = false
  } else {
    // Set end date - default to 23:59
    const newEnd = new Date(selected.getFullYear(), selected.getMonth(), selected.getDate(), 23, 59)
    if (newEnd < interval.start.value) {
      // If end is before start, swap them
      interval.setRange(newEnd, interval.start.value)
    } else {
      interval.setEndDate(newEnd)
    }
    isSelectingStart.value = true
    // Close popover after selecting end date
    isCalendarOpen.value = false
  }
}

function isInRange(day: number) {
  const d = calendarMonth.value.set('date', day).toDate()
  const startDate = new Date(
    interval.start.value.getFullYear(),
    interval.start.value.getMonth(),
    interval.start.value.getDate(),
  )
  const endDate = new Date(
    interval.end.value.getFullYear(),
    interval.end.value.getMonth(),
    interval.end.value.getDate(),
  )
  const checkDate = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  return checkDate >= startDate && checkDate <= endDate
}

function isInHoverPreview(day: number) {
  if (hoveredDay.value == null) return false

  // If no start date exists, don't show range preview
  if (!interval.start.value) return false

  // Check if both dates exist and are on different days
  const startDateOnly = new Date(
    interval.start.value.getFullYear(),
    interval.start.value.getMonth(),
    interval.start.value.getDate(),
  )
  const endDateOnly = interval.end.value
    ? new Date(
        interval.end.value.getFullYear(),
        interval.end.value.getMonth(),
        interval.end.value.getDate(),
      )
    : null

  // If both dates exist AND they are on different days, only highlight the exact hovered day
  if (interval.end.value && endDateOnly && startDateOnly.getTime() !== endDateOnly.getTime()) {
    return day === hoveredDay.value
  }

  // If only start is selected OR both dates are on the same day (end was reset), show range preview
  const hoveredDate = calendarMonth.value.set('date', hoveredDay.value).toDate()
  const checkDate = calendarMonth.value.set('date', day).toDate()

  const [startD, endD] =
    startDateOnly < hoveredDate ? [startDateOnly, hoveredDate] : [hoveredDate, startDateOnly]
  const check = new Date(checkDate.getFullYear(), checkDate.getMonth(), checkDate.getDate())
  return check >= startD && check <= endD
}

function isStartDate(day: number) {
  const d = calendarMonth.value.set('date', day).toDate()
  return (
    d.getFullYear() === interval.start.value.getFullYear() &&
    d.getMonth() === interval.start.value.getMonth() &&
    d.getDate() === interval.start.value.getDate()
  )
}

function isEndDate(day: number) {
  const d = calendarMonth.value.set('date', day).toDate()
  return (
    d.getFullYear() === interval.end.value.getFullYear() &&
    d.getMonth() === interval.end.value.getMonth() &&
    d.getDate() === interval.end.value.getDate()
  )
}

// Time selection state
const selectedStartHour = computed(() => interval.start.value.getHours())
const selectedStartMinute = computed(() => Math.round(interval.start.value.getMinutes() / 5) * 5)
const selectedEndHour = computed(() => interval.end.value.getHours())
const selectedEndMinute = computed(() => Math.round(interval.end.value.getMinutes() / 5) * 5)

// Generate time options (hours 0-23, minutes 0-59 in 5-minute increments)
const hours = Array.from({ length: 24 }, (_, i) => i)
const minutes = Array.from({ length: 12 }, (_, i) => i * 5)

// Update date from time selection (in popover - suppress URL updates while open)
function updateStartTime(hour: number, minute: number) {
  const newDate = new Date(interval.start.value)
  newDate.setHours(hour, minute, 0, 0)
  interval.setStartDate(newDate)
}

function updateEndTime(hour: number, minute: number) {
  const newDate = new Date(interval.end.value)
  newDate.setHours(hour, minute, 0, 0)
  interval.setEndDate(newDate)
}

// Time list refs for scrolling to selected values
const startHourList = ref<HTMLDivElement | null>(null)
const startMinuteList = ref<HTMLDivElement | null>(null)
const endHourList = ref<HTMLDivElement | null>(null)
const endMinuteList = ref<HTMLDivElement | null>(null)

// Scroll to selected value in list
function scrollToSelected(list: HTMLDivElement | null, value: number) {
  if (!list) return
  const buttons = list.querySelectorAll('button')
  const selectedButton = Array.from(buttons).find(
    (btn) => parseInt(btn.textContent || '0', 10) === value,
  )
  if (selectedButton) {
    selectedButton.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }
}

// Watch for popover open/close
watch(isCalendarOpen, (isOpen) => {
  if (isOpen) {
    // Suppress URL updates while popover is open
    interval.suppressUrlUpdates.value = true
    // Scroll to selected values when opening
    nextTick(() => {
      scrollToSelected(startHourList.value, selectedStartHour.value)
      scrollToSelected(startMinuteList.value, selectedStartMinute.value)
      scrollToSelected(endHourList.value, selectedEndHour.value)
      scrollToSelected(endMinuteList.value, selectedEndMinute.value)
    })
  } else {
    // Re-enable URL updates
    interval.suppressUrlUpdates.value = false
    // If we closed due to typing, don't push updates or touch inputs here
    if (!suppressOpenDueToTyping.value) {
      // When popover closes, trigger URL update by setting the current values
      // This ensures any changes made while popover was open are now reflected in URL
      const currentStart = interval.start.value
      const currentEnd = interval.end.value
      // Trigger update by setting the same value (composable will check if URL needs update)
      nextTick(() => {
        interval.setStartDate(currentStart)
        interval.setEndDate(currentEnd)
      })
      // Clear debounce timer and trigger immediately if there's a pending manual input update
      if (manualInputDebounceTimer) {
        clearTimeout(manualInputDebounceTimer)
        manualInputDebounceTimer = null
        // Trigger the update immediately
        updateStartFromFields()
        updateEndFromFields()
      }
    }
  }
})

// Open popover when the overall component gains focus (unless user is typing)
function onContainerFocusIn() {
  if (clearTypingSuppressionTimer) {
    clearTimeout(clearTypingSuppressionTimer)
    clearTypingSuppressionTimer = null
  }
  if (suppressOpenDueToTyping.value) return
  isCalendarOpen.value = true
}

// If focus leaves the whole component (and popover), re-enable auto-open
function onContainerFocusOut(e: FocusEvent) {
  const next = e.relatedTarget as Node | null
  const root = rootEl.value
  const stillInside = !!next && !!(root && root.contains(next))
  if (!stillInside) {
    // Defer clearing suppression to allow immediate refocus back in
    if (clearTypingSuppressionTimer) clearTimeout(clearTypingSuppressionTimer)
    clearTypingSuppressionTimer = setTimeout(() => {
      suppressOpenDueToTyping.value = false
      clearTypingSuppressionTimer = null
    }, 50)
  }
}

// Mark typing; we close on input (not keydown) to avoid losing chars
function onContainerKeyDown(e: KeyboardEvent) {
  const t = e.target as HTMLElement | null
  if (!t) return
  if (t.tagName === 'INPUT') {
    if (e.key !== 'Tab') {
      suppressOpenDueToTyping.value = true
      // Do not close here; wait for actual input event
    }
  }
}

function onContainerInput(e: Event) {
  const t = e.target as HTMLElement | null
  if (!t) return
  if (t.tagName === 'INPUT') {
    suppressOpenDueToTyping.value = true
    if (isCalendarOpen.value) {
      const el = t as HTMLInputElement
      // Close after the value has been applied
      nextTick(() => {
        isCalendarOpen.value = false
        // Restore focus without selecting text
        el.focus()
      })
    }
  }
}

// Explicit trigger should always open, even if suppressed
function openPopoverExplicitly() {
  suppressOpenDueToTyping.value = false
  isCalendarOpen.value = true
}

// Keep popover open when interacting with inputs within this component
function onPopoverFocusOutside(e: { target: EventTarget | null; preventDefault?: () => void }) {
  const t = e?.target as Node | null
  if (t && rootEl.value && rootEl.value.contains(t)) {
    // Prevent Radix from closing popover due to focus moving into our inputs
    e.preventDefault?.()
  }
}

function onPopoverPointerDownOutside(e: {
  target: EventTarget | null
  preventDefault?: () => void
}) {
  const t = e?.target as Node | null
  if (t && rootEl.value && rootEl.value.contains(t)) {
    // Prevent closing when clicking inside the component's inputs/trigger
    e.preventDefault?.()
  }
}

// Shortcut functions
function applyShortcut(type: 'today' | 'yesterday' | '7days' | '30days') {
  const now = new Date()
  let start: Date
  let end: Date = new Date(now)

  switch (type) {
    case 'today':
      start = new Date(now)
      start.setHours(0, 0, 0, 0)
      end.setHours(23, 59, 0, 0)
      break
    case 'yesterday':
      start = new Date(now)
      start.setDate(start.getDate() - 1)
      start.setHours(0, 0, 0, 0)
      end = new Date(start)
      end.setHours(23, 59, 0, 0)
      break
    case '7days':
      start = new Date(now)
      start.setDate(start.getDate() - 7)
      start.setHours(0, 0, 0, 0)
      end.setHours(23, 59, 0, 0)
      break
    case '30days':
      start = new Date(now)
      start.setDate(start.getDate() - 30)
      start.setHours(0, 0, 0, 0)
      end.setHours(23, 59, 0, 0)
      break
  }

  interval.setRange(start, end)
  isCalendarOpen.value = false
}
</script>
<template>
  <div
    ref="rootEl"
    :class="wrapperClass"
    @focusin="onContainerFocusIn"
    @focusout="onContainerFocusOut"
    @keydown="onContainerKeyDown"
    @input="onContainerInput"
  >
    <!-- Start Date Input -->

    <PopoverRoot v-model:open="isCalendarOpen">
      <PopoverTrigger as-child>
        <button
          type="button"
          class="text-green-600 transition-colors hover:text-green-700 dark:hover:text-green-500"
          aria-label="Open calendar"
          @click="openPopoverExplicitly"
        >
          <CalendarDateRangeIcon class="h-5 w-5" aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverPortal>
        <PopoverContent
          side="bottom"
          align="center"
          :side-offset="12"
          :alignOffset="12"
          :collision-padding="{ left: 16, right: 16 }"
          @open-auto-focus.prevent
          @focus-outside="onPopoverFocusOutside"
          @pointer-down-outside="onPopoverPointerDownOutside"
          @close-auto-focus.prevent
          class="z-[100] w-auto border border-gray-200 rounded-lg bg-white p-4 shadow-xl dark:border-gray-700 dark:bg-gray-900"
        >
          <div class="flex gap-6">
            <!-- Start Time (hidden) -->
            <div class="flex flex-col gap-2" style="display: none">
              <!-- Spacer to align with weekday headers -->
              <div class="h-5"></div>
              <label class="text-xs text-gray-500 font-semibold dark:text-gray-400"
                >Start Time</label
              >
              <div class="flex gap-0.5">
                <!-- Hour List -->
                <div
                  ref="startHourList"
                  class="scrollbar-hide h-[212px] flex flex-col gap-0.5 overflow-y-auto"
                >
                  <button
                    v-for="h in hours"
                    :key="h"
                    @click="updateStartTime(h, selectedStartMinute)"
                    class="w-10 rounded px-1.5 py-0.5 text-xs transition-colors"
                    :class="
                      selectedStartHour === h
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
                    "
                  >
                    {{ h.toString().padStart(2, '0') }}
                  </button>
                </div>
                <span class="self-center px-0.5 text-sm font-medium">:</span>
                <!-- Minute List -->
                <div
                  ref="startMinuteList"
                  class="scrollbar-hide h-[212px] flex flex-col gap-0.5 overflow-y-auto"
                >
                  <button
                    v-for="m in minutes"
                    :key="m"
                    @click="updateStartTime(selectedStartHour, m)"
                    class="w-10 rounded px-1.5 py-0.5 text-xs transition-colors"
                    :class="
                      selectedStartMinute === m
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
                    "
                  >
                    {{ m.toString().padStart(2, '0') }}
                  </button>
                </div>
              </div>
            </div>

            <!-- Calendar Section -->
            <div class="flex flex-col gap-2">
              <!-- Month Navigation -->
              <div class="flex items-center justify-between">
                <button
                  @click="prevMonth"
                  class="rounded px-2 py-1 text-sm transition-colors hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <ChevronIcon class="h-4 w-4 -rotate-90" />
                </button>
                <span class="text-sm font-medium">{{ calendarMonth.format('MMMM YYYY') }}</span>
                <button
                  @click="nextMonth"
                  class="rounded px-2 py-1 text-sm transition-colors hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <ChevronIcon class="h-4 w-4 rotate-90" />
                </button>
              </div>

              <!-- Weekday Headers -->
              <div
                class="grid grid-cols-7 mx-auto gap-0 text-center text-xs text-gray-500 font-semibold dark:text-gray-400"
              >
                <span v-for="d in ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']" :key="d">{{
                  d
                }}</span>
              </div>

              <!-- Calendar Days -->
              <div class="grid grid-cols-7 mx-auto gap-0 text-center">
                <!-- Blank days before month starts -->
                <div v-for="i in firstDayOfMonth" :key="'pad-' + i" class="h-10 w-10 select-none" />

                <!-- Days -->
                <button
                  v-for="day in daysInMonth"
                  :key="day"
                  @click="selectDate(day)"
                  @mouseenter="hoveredDay = day"
                  @mouseleave="hoveredDay = null"
                  class="h-10 w-10 flex items-center justify-center text-sm font-medium transition-colors"
                  :class="{
                    'bg-green-600 text-white': isStartDate(day) || isEndDate(day),
                    'rounded-l-md': isStartDate(day),
                    'rounded-r-md': isEndDate(day),
                    'bg-green-600/[0.2] text-gray-900 dark:text-gray-100':
                      isInRange(day) && !isStartDate(day) && !isEndDate(day),
                    'bg-green-600/[0.1] text-gray-800 dark:text-gray-200':
                      isInHoverPreview(day) && !isStartDate(day) && !isEndDate(day),
                    'bg-transparent text-gray-900 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-800':
                      !isInRange(day) &&
                      !isInHoverPreview(day) &&
                      !isStartDate(day) &&
                      !isEndDate(day),
                  }"
                >
                  {{ day }}
                </button>
              </div>

              <!-- Shortcuts -->
              <div class="w-full flex gap-2 border-t border-gray-200 pt-2 dark:border-gray-700">
                <button
                  @click="applyShortcut('today')"
                  class="flex-1 whitespace-nowrap rounded px-2 py-1 text-xs text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                  Today
                </button>
                <button
                  @click="applyShortcut('yesterday')"
                  class="flex-1 whitespace-nowrap rounded px-2 py-1 text-xs text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                  Yesterday
                </button>
                <button
                  @click="applyShortcut('7days')"
                  class="flex-1 whitespace-nowrap rounded px-2 py-1 text-xs text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                  Last 7 days
                </button>
                <button
                  @click="applyShortcut('30days')"
                  class="flex-1 whitespace-nowrap rounded px-2 py-1 text-xs text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                  Last 30 days
                </button>
              </div>
            </div>

            <!-- End Time (hidden) -->
            <div class="flex flex-col gap-2" style="display: none">
              <!-- Spacer to align with weekday headers -->
              <div class="h-5"></div>
              <label class="text-xs text-gray-500 font-semibold dark:text-gray-400">End Time</label>
              <div class="flex gap-0.5">
                <!-- Hour List -->
                <div
                  ref="endHourList"
                  class="scrollbar-hide h-[212px] flex flex-col gap-0.5 overflow-y-auto"
                >
                  <button
                    v-for="h in hours"
                    :key="h"
                    @click="updateEndTime(h, selectedEndMinute)"
                    class="w-10 rounded px-1.5 py-0.5 text-xs transition-colors"
                    :class="
                      selectedEndHour === h
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
                    "
                  >
                    {{ h.toString().padStart(2, '0') }}
                  </button>
                </div>
                <span class="self-center px-0.5 text-sm font-medium">:</span>
                <!-- Minute List -->
                <div
                  ref="endMinuteList"
                  class="scrollbar-hide h-[212px] flex flex-col gap-0.5 overflow-y-auto"
                >
                  <button
                    v-for="m in minutes"
                    :key="m"
                    @click="updateEndTime(selectedEndHour, m)"
                    class="w-10 rounded px-1.5 py-0.5 text-xs transition-colors"
                    :class="
                      selectedEndMinute === m
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
                    "
                  >
                    {{ m.toString().padStart(2, '0') }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </PopoverContent>
      </PopoverPortal>
    </PopoverRoot>

    <div>
      <input
        ref="startMonth"
        :value="startMonthVal"
        type="text"
        inputmode="numeric"
        maxlength="2"
        placeholder="MM"
        :class="fieldClass"
        @input="(e) => handleInput(e, 0, startFields, startValues)"
        @keydown="(e) => handleKeyDown(e, 0, startFields)"
        @focus="(e) => (e.target as HTMLInputElement).select()"
        @blur="() => handleBlur(0, startFields, startValues, debouncedUpdateStartFromFields)"
      />
      <span class="text-gray-500 dark:text-gray-400">/</span>
      <input
        ref="startDay"
        :value="startDayVal"
        type="text"
        inputmode="numeric"
        maxlength="2"
        placeholder="DD"
        :class="fieldClass"
        @input="(e) => handleInput(e, 1, startFields, startValues)"
        @keydown="(e) => handleKeyDown(e, 1, startFields)"
        @focus="(e) => (e.target as HTMLInputElement).select()"
        @blur="() => handleBlur(1, startFields, startValues, debouncedUpdateStartFromFields)"
      />
      <span class="text-gray-500 dark:text-gray-400">/</span>
      <input
        ref="startYear"
        :value="startYearVal"
        type="text"
        inputmode="numeric"
        maxlength="2"
        placeholder="YY"
        :class="fieldClass"
        @input="(e) => handleInput(e, 2, startFields, startValues)"
        @keydown="(e) => handleKeyDown(e, 2, startFields)"
        @focus="(e) => (e.target as HTMLInputElement).select()"
        @blur="() => handleBlur(2, startFields, startValues, debouncedUpdateStartFromFields)"
      />
      <span class="mx-1 text-gray-500 dark:text-gray-400" style="display: none"> </span>
      <input
        ref="startHour"
        :value="startHourVal"
        type="text"
        inputmode="numeric"
        maxlength="2"
        placeholder="HH"
        :class="fieldClass"
        style="display: none"
        @input="(e) => handleInput(e, 3, startFields, startValues)"
        @keydown="(e) => handleKeyDown(e, 3, startFields)"
        @focus="(e) => (e.target as HTMLInputElement).select()"
        @blur="() => handleBlur(3, startFields, startValues, debouncedUpdateStartFromFields)"
      />
      <span class="text-gray-500 dark:text-gray-400" style="display: none">:</span>
      <input
        ref="startMinute"
        :value="startMinuteVal"
        type="text"
        inputmode="numeric"
        maxlength="2"
        placeholder="mm"
        :class="fieldClass"
        style="display: none"
        @input="(e) => handleInput(e, 4, startFields, startValues)"
        @keydown="(e) => handleKeyDown(e, 4, startFields)"
        @focus="(e) => (e.target as HTMLInputElement).select()"
        @blur="() => handleBlur(4, startFields, startValues, debouncedUpdateStartFromFields)"
      />
    </div>
    <span class="text-gray-500 dark:text-gray-400"> - </span>
    <div>
      <input
        ref="endMonth"
        :value="endMonthVal"
        type="text"
        inputmode="numeric"
        maxlength="2"
        placeholder="MM"
        :class="fieldClass"
        @input="(e) => handleInput(e, 0, endFields, endValues)"
        @keydown="(e) => handleKeyDown(e, 0, endFields)"
        @focus="(e) => (e.target as HTMLInputElement).select()"
        @blur="() => handleBlur(0, endFields, endValues, debouncedUpdateEndFromFields)"
      />
      <span class="text-gray-500 dark:text-gray-400">/</span>
      <input
        ref="endDay"
        :value="endDayVal"
        type="text"
        inputmode="numeric"
        maxlength="2"
        placeholder="DD"
        :class="fieldClass"
        @input="(e) => handleInput(e, 1, endFields, endValues)"
        @keydown="(e) => handleKeyDown(e, 1, endFields)"
        @focus="(e) => (e.target as HTMLInputElement).select()"
        @blur="() => handleBlur(1, endFields, endValues, debouncedUpdateEndFromFields)"
      />
      <span class="text-gray-500 dark:text-gray-400">/</span>
      <input
        ref="endYear"
        :value="endYearVal"
        type="text"
        inputmode="numeric"
        maxlength="2"
        placeholder="YY"
        :class="fieldClass"
        @input="(e) => handleInput(e, 2, endFields, endValues)"
        @keydown="(e) => handleKeyDown(e, 2, endFields)"
        @focus="(e) => (e.target as HTMLInputElement).select()"
        @blur="() => handleBlur(2, endFields, endValues, debouncedUpdateEndFromFields)"
      />
      <span class="mx-1 text-gray-500 dark:text-gray-400" style="display: none"> </span>
      <input
        ref="endHour"
        :value="endHourVal"
        type="text"
        inputmode="numeric"
        maxlength="2"
        placeholder="HH"
        :class="fieldClass"
        style="display: none"
        @input="(e) => handleInput(e, 3, endFields, endValues)"
        @keydown="(e) => handleKeyDown(e, 3, endFields)"
        @focus="(e) => (e.target as HTMLInputElement).select()"
        @blur="() => handleBlur(3, endFields, endValues, debouncedUpdateEndFromFields)"
      />
      <span class="text-gray-500 dark:text-gray-400" style="display: none">:</span>
      <input
        ref="endMinute"
        :value="endMinuteVal"
        type="text"
        inputmode="numeric"
        maxlength="2"
        placeholder="mm"
        :class="fieldClass"
        style="display: none"
        @input="(e) => handleInput(e, 4, endFields, endValues)"
        @keydown="(e) => handleKeyDown(e, 4, endFields)"
        @focus="(e) => (e.target as HTMLInputElement).select()"
        @blur="() => handleBlur(4, endFields, endValues, debouncedUpdateEndFromFields)"
      />
    </div>
  </div>
</template>

<style scoped>
.scrollbar-hide {
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* IE and Edge */
}

.scrollbar-hide::-webkit-scrollbar {
  display: none; /* Chrome, Safari, Opera */
}

/* Ensure calendar grid cells have no spacing between them and fixed column widths */
.grid.grid-cols-7 {
  gap: 0 !important;
  row-gap: 0 !important;
  column-gap: 0 !important;
  grid-template-columns: repeat(7, 2.5rem) !important;
  width: fit-content;
  margin-left: auto;
  margin-right: auto;
}

/* Ensure all calendar grid children (buttons, divs, spans) have no spacing */
.grid.grid-cols-7 > * {
  margin: 0 !important;
  width: 2.5rem !important;
  min-width: 2.5rem !important;
  max-width: 2.5rem !important;
}

/* Ensure calendar day buttons touch each other with no gaps or borders */
.grid.grid-cols-7 button {
  border: none !important;
  outline: none !important;
  box-shadow: none !important;
  width: 2.5rem !important;
  min-width: 2.5rem !important;
  max-width: 2.5rem !important;
}

/* Remove focus ring that might create visual gaps */
.grid.grid-cols-7 button:focus {
  outline: none !important;
  box-shadow: none !important;
}
</style>
