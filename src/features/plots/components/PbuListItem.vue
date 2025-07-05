<script setup lang="ts">
interface Props {
  id: number
  label: string
  isActive: boolean
  color: string
}
const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'select-start', id: number, evt: MouseEvent): void
  (e: 'select-hover', id: number): void
  (e: 'toggle', id: number): void
  (e: 'isolate', id: number): void
  (e: 'show-all'): void
}>()

function handleClick(event: MouseEvent) {
  if (event.detail === 1)
    emit('toggle', props.id) // single‑click
  else if (event.detail === 2) emit('isolate', props.id)
  else if (event.detail === 3) emit('show-all')
}
</script>

<template>
  <li
    class="flex cursor-pointer select-none items-center gap-3 transition-opacity"
    :class="props.isActive ? 'opacity-100' : 'opacity-30'"
    @mousedown="emit('select-start', props.id, $event)"
    @mouseenter="emit('select-hover', props.id)"
    @click="handleClick"
  >
    <div class="h-2 w-10 rounded" :style="{ backgroundColor: props.color }"></div>
    <span>PBU {{ props.label }}</span>
  </li>
</template>
