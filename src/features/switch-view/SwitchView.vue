<script setup lang="ts">
import { useSwitchView } from './useSwitchView'

const props = withDefaults(
  defineProps<{
    views: Record<string, string>
  }>(),
  {
    views: () => ({ 'trend-view': 'trend', 'table-view': 'table' }),
  },
)
const switchView = useSwitchView()
</script>

<template>
  <nav class="flex gap-5">
    <button
      v-for="($view, icon) in props.views"
      @click="switchView.setView($view)"
      :key="$view"
      class="text-clover transition-all"
      :class="{ 'opacity-25': switchView.view.value !== $view }"
      :aria-label="`Switch to ${$view} view`"
      :aria-pressed="switchView.view.value === $view"
      :title="`Switch to ${$view} view`"
    >
      <Icon :name="icon" class="h-6 w-6" />
    </button>
  </nav>
</template>
