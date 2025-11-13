<script setup lang="ts">
import { computed } from 'vue'
import { useSwitchView, VIEWS as allViews, type View } from './useSwitchView'

const props = withDefaults(
  defineProps<{
    views: View[]
  }>(),
  {
    views: () => ['table', 'trend'],
  },
)
const switchView = useSwitchView()

const availableViews = computed(() => Object.values(props.views))
const getIcon = (view: View) => `${view}-view`
</script>

<template>
  <nav class="flex gap-5">
    <button
      v-for="$view in allViews"
      @click="switchView.setView($view)"
      :key="$view"
      class="text-clover transition-all disabled:cursor-not-allowed dark:text-eos-greenery disabled:text-zinc dark:disabled:text-zinc"
      :class="{ 'opacity-50': switchView.view.value !== $view && availableViews.length !== 1 }"
      :aria-label="`Switch to ${$view} view`"
      :aria-pressed="switchView.view.value === $view || availableViews.length === 1"
      :title="`Switch to ${$view} view`"
      :disabled="!views.includes($view)"
    >
      <Icon :name="getIcon($view)" class="h-6 w-6" />
    </button>
  </nav>
</template>
