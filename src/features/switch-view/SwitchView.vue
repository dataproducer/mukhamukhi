<script setup lang="ts">
import { useSwitchView } from './useSwitchView'

const props = defineProps<{
  views: Record<string, string>
}>()
const switchView = useSwitchView(props.views)
</script>

<template>
  <nav class="flex gap-5">
    <button
      v-for="($view, icon) in switchView.views"
      @click="switchView.setView($view)"
      :key="$view"
      class="text-clover transition-all"
      :class="{ 'opacity-25': switchView.view.value !== $view }"
    >
      <Icon :name="icon" class="h-6 w-6" />
    </button>
  </nav>
</template>
