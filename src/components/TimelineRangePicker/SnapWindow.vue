<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import SnapHandle from './SnapHandle.vue'
import { SNAP_ZONE_WIDTH } from './types'

const props = withDefaults(
  defineProps<{
    zoneWidth?: number
    zoneLabels?: string[]
  }>(),
  {
    zoneWidth: SNAP_ZONE_WIDTH,
    zoneLabels: () => ['1h', '1d', '1w', '1mo'],
  },
)

const emit = defineEmits<{
  'zone-change': [startZone: number, endZone: number]
}>()

const hovered = ref(false)
const dragging = ref(false)
const dragStartX = ref<number | null>(null)
const startingOffset = ref(0)
const localOffset = ref(0)
const localZone = ref(0)
const pointerId = ref<number | null>(null)
const leftZone = ref(0)
const rightZone = ref(0)

const maxZone = computed(() => props.zoneLabels.length)
const maxOffset = computed(() => maxZone.value * props.zoneWidth)

const displayOffset = computed(() => localOffset.value)
const displayDragging = computed(() => dragging.value)

const activeLabel = computed(() => buildLabel(localZone.value))

const windowStyle = computed(() => ({
  transform: `translate3d(${displayOffset.value}px, 0, 0)`,
}))

const centerLabel = computed(() => {
  if (displayDragging.value) return activeLabel.value || ''
  const startLabel = buildLabel(leftZone.value)
  const endLabel = buildLabel(rightZone.value)
  if (startLabel && endLabel) {
    return startLabel === endLabel ? startLabel : `${startLabel} → ${endLabel}`
  }
  return startLabel || endLabel || ''
})

const paddingStyle = computed(() => {
  const padding = `${maxOffset.value}px`
  return {
    paddingLeft: padding,
    paddingRight: padding,
  }
})

// Emission control: only emit when selection is stable
const STABLE_DELAY_MS = 200
let stableTimer: number | null = null

const clearStableTimer = () => {
  if (stableTimer !== null) {
    window.clearTimeout(stableTimer)
    stableTimer = null
  }
}

const emitZones = (start: number, end: number) => {
  emit('zone-change', start, end)
}

const scheduleStableEmit = () => {
  // If both zones are zero, emit immediately to signal stop
  if (leftZone.value === 0 && rightZone.value === 0) {
    clearStableTimer()
    emitZones(0, 0)
    return
  }

  clearStableTimer()
  stableTimer = window.setTimeout(() => {
    stableTimer = null
    emitZones(leftZone.value, rightZone.value)
  }, STABLE_DELAY_MS)
}

const buildLabel = (zone: number) => {
  if (zone === 0) return ''
  const index = Math.abs(zone) - 1
  if (index < 0 || index >= props.zoneLabels.length) return ''
  const base = props.zoneLabels[index]
  const prefix = zone > 0 ? '+' : '-'
  return `${prefix}${base}`
}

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
    leftZone.value = zone
    rightZone.value = zone
    scheduleStableEmit()
  }

  localOffset.value = nextOffset
}

const cleanupListeners = () => {
  window.removeEventListener('pointermove', handlePointerMove)
  window.removeEventListener('pointerup', handlePointerUp)
  window.removeEventListener('pointercancel', handlePointerCancel)
  pointerId.value = null
}

const finishDrag = () => {
  dragging.value = false
  dragStartX.value = null
  startingOffset.value = 0
  if (localZone.value !== 0) {
    localZone.value = 0
    leftZone.value = 0
    rightZone.value = 0
    clearStableTimer()
    emitZones(0, 0)
  }
  localOffset.value = 0
}

const handlePointerMove = (event: PointerEvent) => {
  if (!dragging.value || dragStartX.value === null) return
  const delta = event.clientX - dragStartX.value + startingOffset.value
  applyDelta(delta)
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
  const target = event.currentTarget as HTMLElement
  pointerId.value = event.pointerId
  target.setPointerCapture(event.pointerId)

  dragging.value = true
  hovered.value = true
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
  if (dragging.value) return
  hovered.value = false
}

const handleLeftZoneChange = (zone: number) => {
  leftZone.value = zone
  scheduleStableEmit()
}

const handleRightZoneChange = (zone: number) => {
  rightZone.value = zone
  scheduleStableEmit()
}

onBeforeUnmount(() => {
  cleanupListeners()
  clearStableTimer()
})
</script>

<template>
  <div class="relative w-full" :style="paddingStyle">
    <div
      class="pointer-events-auto relative h-7 min-w-[200px] w-full flex cursor-grab items-stretch rounded bg-primary/20 text-primary transition-transform duration-200 ease-out"
      :class="{
        'shadow-lg': hovered || displayDragging,
        'cursor-grabbing transition-none': displayDragging,
      }"
      :style="windowStyle"
      @pointerdown.stop="handlePointerDown"
      @pointerenter="handlePointerEnter"
      @pointerleave="handlePointerLeave"
    >
      <div class="relative h-full w-4 flex flex-shrink-0 items-center justify-center -ml-2">
        <SnapHandle
          :zone-width="props.zoneWidth"
          :zone-labels="props.zoneLabels"
          @zone-change="handleLeftZoneChange"
        />
      </div>

      <div class="flex flex-1 items-center justify-center">
        <span class="text-xs font-semibold tracking-wider">{{ centerLabel }}</span>
      </div>

      <div class="relative h-full w-4 flex flex-shrink-0 items-center justify-center -mr-2">
        <SnapHandle
          :zone-width="props.zoneWidth"
          :zone-labels="props.zoneLabels"
          @zone-change="handleRightZoneChange"
        />
      </div>
    </div>
  </div>
</template>
