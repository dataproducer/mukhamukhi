<script setup lang="ts">
import { useRouter, useRoute } from 'vue-router'

interface Props {
  id: number
  label: string
  isActive: boolean
  color: string
  getNavigationUrl?: (childId: number | string) => string | undefined
}
const props = defineProps<Props>()

const router = useRouter()
const route = useRoute()

const emit = defineEmits<{
  (e: 'select-start', id: number, evt: MouseEvent): void
  (e: 'select-hover', id: number): void
  (e: 'toggle', id: number): void
  (e: 'isolate', id: number): void
  (e: 'show-all'): void
}>()

function handleClick(event: MouseEvent) {
  // Check for CMD (Mac) or CTRL (Windows/Linux) modifier
  if (event.metaKey || event.ctrlKey) {
    if (props.getNavigationUrl) {
      const navigationUrl = props.getNavigationUrl(props.id)
      if (navigationUrl) {
        event.preventDefault()
        event.stopPropagation()
        // Preserve query parameters like MainCell does
        const queryString = new URLSearchParams(route.query as Record<string, string>).toString()
        const url = navigationUrl + (queryString ? `?${queryString}` : '')
        router.push(url)
      }
    }
    return
  }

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
    <span>{{ props.label }}</span>
  </li>
</template>
