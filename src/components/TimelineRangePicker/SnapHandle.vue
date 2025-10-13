<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useDebounceFn } from '@vueuse/core'
import { SNAP_ZONE_WIDTH } from './types'

const props = withDefaults(
  defineProps<{
    zoneWidth?: number
    zoneLabels?: string[]
    debounceMs?: number
  }>(),
  {
    zoneWidth: SNAP_ZONE_WIDTH,
    zoneLabels: () => ['1h', '1d', '1w', '1mo'],
    debounceMs: 300,
  },
)

const emit = defineEmits<{
  'zone-change': [zone: number]
}>()

const wrapperRef = ref<HTMLElement | null>(null)
const hovered = ref(false)
const dragging = ref(false)
const dragStartX = ref<number | null>(null)
const startingOffset = ref(0)
const localOffset = ref(0)
const localZone = ref(0)
const pointerId = ref<number | null>(null)

const maxZone = computed(() => props.zoneLabels.length)
const maxOffset = computed(() => maxZone.value * props.zoneWidth)
const HANDLE_WIDTH = 12
const HANDLE_HEIGHT = 40
const LABEL_OFFSET = 12

const baseCenterX = ref(0)
const baseCenterY = ref(0)
const measured = ref(false)
let resizeObserver: ResizeObserver | null = null

const measure = () => {
  const el = wrapperRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  baseCenterX.value = rect.width / 2
  baseCenterY.value = rect.height / 2
  measured.value = rect.width > 0 && rect.height > 0
}

const displayZone = computed(() => localZone.value)
const displayOffset = computed(() => localOffset.value)
const displayResizing = computed(() => dragging.value)

const handleOpacityClass = computed(() =>
  hovered.value || displayResizing.value ? 'opacity-100' : 'opacity-80',
)

const handleLeft = computed(() => baseCenterX.value + displayOffset.value - HANDLE_WIDTH / 2)
const handleTop = computed(() => baseCenterY.value - HANDLE_HEIGHT / 2)

const handleStyle = computed(() => ({
  visibility: (measured.value ? 'visible' : 'hidden') as 'visible' | 'hidden',
  left: `${handleLeft.value}px`,
  top: `${handleTop.value}px`,
}))

const labelStyle = computed(() => ({
  visibility: (measured.value ? 'visible' : 'hidden') as 'visible' | 'hidden',
  left: `${handleLeft.value + HANDLE_WIDTH / 2}px`,
  top: `${handleTop.value - LABEL_OFFSET}px`,
}))

const zoneIndicators = computed(() => {
  if (!measured.value || !displayResizing.value || displayZone.value === 0) return []
  const positions: { left: string; top: string; key: number }[] = []
  const count = Math.abs(displayZone.value)
  const sign = displayZone.value > 0 ? 1 : -1
  const base = baseCenterX.value
  for (let i = 1; i <= count; i++) {
    const offset = sign > 0 ? (i - 1) * props.zoneWidth : -(i - 1) * props.zoneWidth
    positions.push({
      left: `${base + offset}px`,
      top: `${baseCenterY.value}px`,
      key: i,
    })
  }
  return positions
})

const buildLabel = (zone: number) => {
  if (zone === 0) return ''
  const index = Math.abs(zone) - 1
  if (index < 0 || index >= props.zoneLabels.length) return ''
  const base = props.zoneLabels[index]
  const prefix = zone > 0 ? '+' : '-'
  return `${prefix}${base}`
}

const activeLabel = computed(() => buildLabel(displayZone.value))

// Debounced emitter for zone changes (trailing)
const emitZoneChange = useDebounceFn((zone: number) => {
  emit('zone-change', zone)
}, props.debounceMs)

const clampOffset = (value: number) => {
  if (maxZone.value === 0) return 0
  const limit = maxOffset.value
  return Math.max(-limit, Math.min(limit, value))
}

const applyDelta = (delta: number) => {
  if (maxZone.value === 0) {
    localOffset.value = 0
    localZone.value = 0
    return
  }

  const clamped = clampOffset(delta)
  const zone = Math.max(
    -maxZone.value,
    Math.min(maxZone.value, Math.round(clamped / props.zoneWidth)),
  )
  const nextOffset = zone * props.zoneWidth

  if (zone !== localZone.value) {
    localZone.value = zone
    emitZoneChange(zone)
  }

  localOffset.value = nextOffset
}

const cleanupListeners = () => {
  window.removeEventListener('pointermove', handlePointerMove)
  window.removeEventListener('pointerup', handlePointerUp)
  window.removeEventListener('pointercancel', handlePointerCancel)
  pointerId.value = null
}

const handlePointerMove = (event: PointerEvent) => {
  if (!dragging.value || dragStartX.value === null) return
  const delta = event.clientX - dragStartX.value + startingOffset.value
  applyDelta(delta)
}

const finishDrag = () => {
  dragging.value = false
  dragStartX.value = null
  startingOffset.value = 0
  if (localZone.value !== 0) {
    localZone.value = 0
    emitZoneChange(0)
  }
  localOffset.value = 0
}

const handlePointerUp = (event: PointerEvent) => {
  if (!dragging.value) return
  const target = event.target as HTMLElement | undefined
  if (pointerId.value !== null) {
    target?.releasePointerCapture(pointerId.value)
  }
  finishDrag()
  cleanupListeners()
}

const handlePointerCancel = () => {
  if (!dragging.value) return
  finishDrag()
  cleanupListeners()
}

const handlePointerDown = (event: PointerEvent) => {
  measure()
  const target = event.target as HTMLElement
  pointerId.value = event.pointerId
  target.setPointerCapture(event.pointerId)

  dragging.value = true
  dragStartX.value = event.clientX
  startingOffset.value = localOffset.value

  window.addEventListener('pointermove', handlePointerMove)
  window.addEventListener('pointerup', handlePointerUp)
  window.addEventListener('pointercancel', handlePointerCancel)
}

const handlePointerEnter = () => {
  hovered.value = true
}

const handlePointerLeave = () => {
  hovered.value = false
}

onBeforeUnmount(() => {
  cleanupListeners()
  resizeObserver?.disconnect()
  resizeObserver = null
  // Cancel any pending debounced emits
  // @ts-expect-error vueuse augments function with cancel
  emitZoneChange.cancel?.()
})

onMounted(() => {
  measure()
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => {
      measure()
    })
    if (wrapperRef.value) {
      resizeObserver.observe(wrapperRef.value)
    }
  }
})
</script>

<template>
  <div ref="wrapperRef" class="pointer-events-none relative h-full w-full">
    <div
      v-for="indicator in zoneIndicators"
      :key="indicator.key"
      class="pointer-events-none absolute h-1.5 w-1.5 rounded-full bg-clover opacity-40 transition-opacity duration-200 -translate-x-1/2 -translate-y-1/2"
      :style="{ left: indicator.left, top: indicator.top }"
    ></div>

    <div
      v-if="displayResizing && activeLabel"
      class="pointer-events-none absolute whitespace-nowrap text-xs text-clover font-semibold -translate-x-1/2 -translate-y-2"
      :style="labelStyle"
    >
      {{ activeLabel }}
    </div>

    <div
      class="pointer-events-auto absolute transition-all duration-200 ease-out"
      :class="{ 'transition-none': displayResizing }"
      :style="handleStyle"
    >
      <div
        class="touch-none relative h-10 w-3 cursor-ew-resize rounded bg-clover transition-opacity duration-200 ease-out"
        :class="handleOpacityClass"
        @pointerdown.stop="handlePointerDown"
        @pointerenter="handlePointerEnter"
        @pointerleave="handlePointerLeave"
      >
        <div
          class="pointer-events-none absolute bottom-[10px] left-1 top-[10px] w-px bg-white"
        ></div>
        <div
          class="pointer-events-none absolute bottom-[10px] right-1 top-[10px] w-px bg-white"
        ></div>
      </div>
    </div>
  </div>
</template>
