<script setup lang="ts">
import { computed } from 'vue'

type PillState = 'on' | 'off' | 'idle' | 'unknown'

const props = defineProps<{
  status?: string | null
  text?: string
}>()

const normalizedStatus = computed(() => props.status?.toString().trim().toLowerCase())

const state = computed<PillState>(() => {
  switch (normalizedStatus.value) {
    case 'online':
    case 'charging':
      return 'on'
    case 'offline':
    case 'discharging':
      return 'off'
    case 'resting':
    case 'idle':
      return 'idle'
    default:
      return 'unknown'
  }
})

const stateClass = computed(() => {
  switch (state.value) {
    case 'on':
      return 'bg-green-100 text-green-800'
    case 'off':
      return 'bg-red-100 text-red-800'
    case 'idle':
      return 'bg-yellow-100 text-yellow-900'
    default:
      return 'bg-zinc-100 text-zinc-800'
  }
})

const displayText = computed(() => {
  if (props.text) return props.text
  if (!normalizedStatus.value) return 'Unknown'
  return normalizedStatus.value.charAt(0).toUpperCase() + normalizedStatus.value.slice(1)
})
</script>

<template>
  <div
    class="h-6 inline-flex w-fit items-center justify-center gap-2.5 rounded px-2 text-xs"
    :class="stateClass"
  >
    {{ displayText }}
  </div>
</template>
