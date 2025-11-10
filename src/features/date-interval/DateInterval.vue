<script setup lang="ts">
import { ref, watch, onMounted, nextTick } from 'vue'
import { useDateInterval } from './useDateInterval'
import { CalendarDateRangeIcon } from '@heroicons/vue/24/outline'

// Hook: URL is source of truth
const interval = useDateInterval()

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
  'w-5 h-9 border-0 bg-transparent  text-base text-gray-900 font-medium dark:text-white focus:outline-none focus:ring-0 text-center'

// Wrapper class for the combined input
const wrapperClass =
  'px-2 inline-flex items-center border border-gray-300 rounded bg-white px-1  text-base dark:border-gray-700 dark:bg-gray-900 focus-within:outline-none focus-within:ring-2 focus-within:ring-blue-500'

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
  // Always update date on blur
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

// Focus first empty field on mount
onMounted(() => {
  // Focus logic could go here if needed
})
</script>
<template>
  <div class="inline-flex items-center gap-4">
    <!-- Start Date Input -->
    <div :class="wrapperClass">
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
        @blur="() => handleBlur(0, startFields, startValues, updateStartFromFields)"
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
        @blur="() => handleBlur(1, startFields, startValues, updateStartFromFields)"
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
        @blur="() => handleBlur(2, startFields, startValues, updateStartFromFields)"
      />
      <span class="mx-1 text-gray-500 dark:text-gray-400"> </span>
      <input
        ref="startHour"
        :value="startHourVal"
        type="text"
        inputmode="numeric"
        maxlength="2"
        placeholder="HH"
        :class="fieldClass"
        @input="(e) => handleInput(e, 3, startFields, startValues)"
        @keydown="(e) => handleKeyDown(e, 3, startFields)"
        @focus="(e) => (e.target as HTMLInputElement).select()"
        @blur="() => handleBlur(3, startFields, startValues, updateStartFromFields)"
      />
      <span class="text-gray-500 dark:text-gray-400">:</span>
      <input
        ref="startMinute"
        :value="startMinuteVal"
        type="text"
        inputmode="numeric"
        maxlength="2"
        placeholder="mm"
        :class="fieldClass"
        @input="(e) => handleInput(e, 4, startFields, startValues)"
        @keydown="(e) => handleKeyDown(e, 4, startFields)"
        @focus="(e) => (e.target as HTMLInputElement).select()"
        @blur="() => handleBlur(4, startFields, startValues, updateStartFromFields)"
      />
    </div>

    <button type="button" class="text-green-600">
      <CalendarDateRangeIcon class="h-5 w-5" aria-hidden="true" />
    </button>

    <!-- End Date Input -->
    <div :class="wrapperClass">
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
        @blur="() => handleBlur(0, endFields, endValues, updateEndFromFields)"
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
        @blur="() => handleBlur(1, endFields, endValues, updateEndFromFields)"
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
        @blur="() => handleBlur(2, endFields, endValues, updateEndFromFields)"
      />
      <span class="mx-1 text-gray-500 dark:text-gray-400"> </span>
      <input
        ref="endHour"
        :value="endHourVal"
        type="text"
        inputmode="numeric"
        maxlength="2"
        placeholder="HH"
        :class="fieldClass"
        @input="(e) => handleInput(e, 3, endFields, endValues)"
        @keydown="(e) => handleKeyDown(e, 3, endFields)"
        @focus="(e) => (e.target as HTMLInputElement).select()"
        @blur="() => handleBlur(3, endFields, endValues, updateEndFromFields)"
      />
      <span class="text-gray-500 dark:text-gray-400">:</span>
      <input
        ref="endMinute"
        :value="endMinuteVal"
        type="text"
        inputmode="numeric"
        maxlength="2"
        placeholder="mm"
        :class="fieldClass"
        @input="(e) => handleInput(e, 4, endFields, endValues)"
        @keydown="(e) => handleKeyDown(e, 4, endFields)"
        @focus="(e) => (e.target as HTMLInputElement).select()"
        @blur="() => handleBlur(4, endFields, endValues, updateEndFromFields)"
      />
    </div>
  </div>
</template>
