<script setup lang="ts">
import { computed } from 'vue'
import { useSwitchView } from './useSwitchView'

const props = withDefaults(
  defineProps<{
    views: Record<string, string>
  }>(),
  {
    views: () => ({ 'table-view': 'table', 'trend-view': 'trend' }),
  },
)
const switchView = useSwitchView()
const availableViews = computed(() => Object.values(props.views))
</script>

<template>
  <nav class="flex gap-5">
    <button
      v-for="($view, icon) in props.views"
      @click="switchView.setView($view)"
      :key="$view"
      class="text-clover transition-all"
      :class="{ 'opacity-25': switchView.view.value !== $view && availableViews.length !== 1 }"
      :aria-label="`Switch to ${$view} view`"
      :aria-pressed="switchView.view.value === $view || availableViews.length === 1"
      :title="`Switch to ${$view} view`"
    >
      <Icon :name="icon" class="h-6 w-6" />
    </button>
  </nav>
</template>
