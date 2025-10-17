<script setup lang="ts">
import { computed, nextTick, onMounted, onBeforeUnmount, ref, watch } from 'vue'
import IMask, { type InputMask } from 'imask'

type Model = string | null

const props = defineProps<{
  modelValue?: Model
  placeholder?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', v: Model): void
  (e: 'change', v: Model): void
}>()

const isOpen = ref(false)
const inputEl = ref<HTMLInputElement | null>(null)
const popoverEl = ref<HTMLElement | null>(null)
const popoverStyle = ref<{ left: string; top: string; zIndex: number }>({
  left: '0px',
  top: '0px',
  zIndex: 2147483647,
})

const internal = ref<string>(props.modelValue ?? '')
const mask = ref<InputMask<any> | null>(null)

watch(
  () => props.modelValue,
  (v) => {
    const normalized = (v ?? '').trimEnd()
    if (normalized !== internal.value) internal.value = normalized
  },
)

watch(
  () => internal.value,
  (value) => {
    if (mask.value && mask.value.value !== value) {
      mask.value.value = value
    }
  },
)

function toModel(value: string): Model {
  return value.length ? value : null
}

function setInternal(value: string, { emitChange = false }: { emitChange?: boolean } = {}) {
  const normalized = value.trimEnd()
  const model = toModel(normalized)
  const changed = internal.value !== normalized
  if (changed) {
    internal.value = normalized
    emit('update:modelValue', model)
  }
  if (emitChange) emit('change', model)
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n))
}

function toPartsFromString(s: string) {
  // Expecting MM/DD/YY HH
  const match = s.match(/^(\d{2})\/(\d{2})\/(\d{2})\s(\d{2})$/)
  if (!match) return null
  const mm = clamp(parseInt(match[1]), 1, 12)
  const dd = clamp(parseInt(match[2]), 1, 31)
  const yy = parseInt(match[3])
  const hh = clamp(parseInt(match[4]), 0, 23)
  return { mm, dd, yy, hh }
}

function pad2(n: number) {
  return n.toString().padStart(2, '0')
}

function fromDate(d: Date) {
  const mm = pad2(d.getMonth() + 1)
  const dd = pad2(d.getDate())
  const yy = pad2(d.getFullYear() % 100)
  const hh = pad2(d.getHours())
  return `${mm}/${dd}/${yy} ${hh}`
}

function tryMakeValidDate(parts: { mm: number; dd: number; yy: number; hh: number }) {
  const fullYear = 2000 + parts.yy
  const d = new Date(fullYear, parts.mm - 1, parts.dd, parts.hh, 0, 0, 0)
  // Validate that date rolled correctly
  if (d.getFullYear() === fullYear && d.getMonth() === parts.mm - 1 && d.getDate() === parts.dd)
    return d
  return null
}

function handleBlur() {
  const current = internal.value
  if (!current) return
  const parts = toPartsFromString(current)
  if (!parts) return
  const maybe = tryMakeValidDate(parts)
  const next = maybe ? fromDate(maybe) : current
  if (maybe) setInternal(next)
  emit('change', toModel(next))
}

// Calendar state
const today = new Date()
const initialCal: Date = (() => {
  const p = toPartsFromString(internal.value || '')
  if (p) {
    const d = tryMakeValidDate(p)
    if (d) return d
  }
  return today
})()
const calActive = ref<Date>(initialCal)

const selected = computed<Date | null>({
  get: () => {
    const p = toPartsFromString(internal.value || '')
    return p ? tryMakeValidDate(p) : null
  },
  set: (d: Date | null) => {
    if (d) setInternal(fromDate(d), { emitChange: true })
    else setInternal('', { emitChange: true })
  },
})

watch(selected, (value) => {
  if (value) calActive.value = new Date(value)
})

function startOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1)
}
function endOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0)
}
function addMonths(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth() + n, 1)
}

const monthLabel = computed(() =>
  calActive.value.toLocaleString(undefined, { month: 'long', year: 'numeric' }),
)

const monthGrid = computed(() => {
  const start = startOfMonth(calActive.value)
  const end = endOfMonth(calActive.value)
  const startWeekday = (start.getDay() + 6) % 7 // Mon=0
  const days: { date: Date; inMonth: boolean }[] = []
  // Leading blanks
  for (let i = 0; i < startWeekday; i++) {
    const d = new Date(start)
    d.setDate(start.getDate() - (startWeekday - i))
    days.push({ date: d, inMonth: false })
  }
  // Current month
  for (let i = 1; i <= end.getDate(); i++) {
    days.push({ date: new Date(start.getFullYear(), start.getMonth(), i), inMonth: true })
  }
  // Trailing to fill 6x7 grid
  while (days.length % 7 !== 0) {
    const last = days[days.length - 1].date
    const d = new Date(last)
    d.setDate(last.getDate() + 1)
    days.push({ date: d, inMonth: false })
  }
  return days
})

function sameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

function pickDay(d: Date) {
  const base = selected.value ?? new Date(calActive.value)
  const next = new Date(d.getFullYear(), d.getMonth(), d.getDate(), base.getHours(), 0, 0, 0)
  selected.value = next
}

function pickHour(h: number) {
  const base = selected.value ?? new Date(calActive.value)
  const next = new Date(base)
  next.setHours(h)
  selected.value = next
  // Close when hour picked
  isOpen.value = false
}

function toggleOpen() {
  const next = !isOpen.value
  isOpen.value = next
  if (next) {
    // Ensure calendar shows current model's month on open
    const p = toPartsFromString(internal.value || '')
    if (p) {
      const d = tryMakeValidDate(p)
      if (d) {
        calActive.value = new Date(d)
        selected.value = d
      }
    } else {
      calActive.value = new Date(today)
    }
    nextTick().then(() => positionPopover())
  }
}

function onClickOutside(e: MouseEvent) {
  const t = e.target as Node
  if (isOpen.value) {
    const clickInPopover = !!(popoverEl.value && popoverEl.value.contains(t))
    const clickInInput = !!(inputEl.value && inputEl.value.contains(t))
    // Close if click outside popover OR on the input itself
    if (!clickInPopover || clickInInput) isOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('mousedown', onClickOutside)
  if (!inputEl.value) return

  const instance = IMask(inputEl.value, {
    mask: 'MM/DD/YY HH',
    lazy: true,
    overwrite: true,
    blocks: {
      MM: {
        mask: IMask.MaskedRange,
        from: 1,
        to: 12,
        maxLength: 2,
        autofix: 'pad',
      },
      DD: {
        mask: IMask.MaskedRange,
        from: 1,
        to: 31,
        maxLength: 2,
        autofix: 'pad',
      },
      YY: {
        mask: IMask.MaskedRange,
        from: 0,
        to: 99,
        maxLength: 2,
        autofix: 'pad',
      },
      HH: {
        mask: IMask.MaskedRange,
        from: 0,
        to: 23,
        maxLength: 2,
        autofix: 'pad',
      },
    },
  })

  mask.value = instance
  if (internal.value) {
    instance.value = internal.value
  }

  instance.on('accept', () => {
    const next = instance.value.trimEnd()
    setInternal(next)
  })
  window.addEventListener('scroll', onWinScroll, true)
  window.addEventListener('resize', onWinResize)
})

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', onClickOutside)
  mask.value?.destroy()
  mask.value = null
  window.removeEventListener('scroll', onWinScroll, true)
  window.removeEventListener('resize', onWinResize)
})

function positionPopover() {
  const anchor = inputEl.value
  const pop = popoverEl.value
  if (!anchor || !pop) return
  const rect = anchor.getBoundingClientRect()
  const gap = 6
  const width = pop.offsetWidth || 260
  const height = pop.offsetHeight || 260
  let left = rect.left
  let top = rect.bottom + gap
  // Flip horizontally if overflowing right
  const maxLeft = window.innerWidth - width - 8
  if (left > maxLeft) left = Math.max(8, maxLeft)
  // Flip vertically if not enough space below
  const spaceBelow = window.innerHeight - rect.bottom
  if (spaceBelow < height + gap && rect.top > height + gap) {
    top = rect.top - height - gap
  }
  popoverStyle.value = { left: `${left}px`, top: `${top}px`, zIndex: 2147483647 }
}

const onWinScroll = () => {
  if (isOpen.value) positionPopover()
}
const onWinResize = () => {
  if (isOpen.value) positionPopover()
}
</script>

<template>
  <div class="relative inline-flex items-center gap-2">
    <div class="relative">
      <input
        ref="inputEl"
        :placeholder="placeholder ?? 'MM/DD/YY HH'"
        class="w-44 border border-gray-300 rounded-md bg-white px-2 py-1.5 text-sm font-mono dark:border-gray-700 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        :value="internal"
        @blur="handleBlur"
      />
      <button
        type="button"
        class="absolute right-1 top-1/2 p-1 text-gray-600 -translate-y-1/2 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
        aria-label="Open calendar"
        @click="toggleOpen"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          class="size-4"
        >
          <path
            d="M7 2a1 1 0 0 1 1 1v1h8V3a1 1 0 1 1 2 0v1h1a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h1V3a1 1 0 0 1 1-1Zm12 8H5v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8Zm-1-3V6H6v1h12Z"
          />
        </svg>
      </button>
    </div>

    <Teleport to="body">
      <div
        v-if="isOpen"
        ref="popoverEl"
        class="fixed w-[260px] border border-gray-200 rounded-md bg-white p-2 shadow-xl dark:border-gray-700 dark:bg-gray-900"
        :style="popoverStyle"
      >
        <div class="mb-1 flex items-center justify-between">
          <button
            class="rounded px-1.5 py-0.5 text-xs hover:bg-gray-100 dark:hover:bg-gray-800"
            @click="calActive = addMonths(calActive, -1)"
          >
            ‹
          </button>
          <div class="text-xs font-medium">{{ monthLabel }}</div>
          <button
            class="rounded px-1.5 py-0.5 text-xs hover:bg-gray-100 dark:hover:bg-gray-800"
            @click="calActive = addMonths(calActive, 1)"
          >
            ›
          </button>
        </div>
        <div class="grid grid-cols-7 mb-1 gap-0.5 text-center text-[10px] text-gray-500">
          <div>Mon</div>
          <div>Tue</div>
          <div>Wed</div>
          <div>Thu</div>
          <div>Fri</div>
          <div>Sat</div>
          <div>Sun</div>
        </div>
        <div class="grid grid-cols-7 mb-2 gap-0.5">
          <button
            v-for="(cell, i) in monthGrid"
            :key="i"
            class="h-7 rounded text-xs hover:bg-blue-50 dark:hover:bg-gray-800"
            :class="[
              !cell.inMonth ? 'text-gray-400' : 'text-gray-900 dark:text-gray-100',
              selected && sameDay(cell.date, selected)
                ? 'bg-blue-600 text-white hover:bg-blue-600'
                : '',
              sameDay(cell.date, today) && !selected ? 'ring-1 ring-blue-400' : '',
            ]"
            @click="pickDay(cell.date)"
          >
            {{ cell.date.getDate() }}
          </button>
        </div>

        <div class="flex items-center gap-2">
          <label class="text-xs text-gray-500" for="dtp-hour">Hour</label>
          <select
            id="dtp-hour"
            class="border border-gray-300 rounded bg-white px-1.5 py-1 text-xs dark:border-gray-700 dark:bg-gray-900"
            :value="selected ? selected.getHours() : 0"
            @change="pickHour(parseInt(($event.target as HTMLSelectElement).value))"
          >
            <option v-for="h in 24" :key="h" :value="h - 1">
              {{ (h - 1).toString().padStart(2, '0') }}
            </option>
          </select>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.size-4 {
  width: 16px;
  height: 16px;
}
</style>
