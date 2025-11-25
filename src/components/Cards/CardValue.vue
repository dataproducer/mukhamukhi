<script setup lang="ts">
import { computed } from 'vue'
import { useLoadingState } from '@/composables/useLoadingState'

withDefaults(
  defineProps<{
    color?: string
  }>(),
  {
    color: 'text-midnight dark:text-white',
  },
)

const isLoading = useLoadingState()

const textSize = computed(() => 'text-4xl')
</script>
<template>
  <transition name="fade" mode="out-in">
    <p class="inline-flex items-end gap-1 font-bold" :class="[textSize]" v-if="isLoading">
      <span class="skeleton w-20" :class="[textSize]">&nbsp;</span>
      <span class="skeleton w-8 text-base">&nbsp;</span>
    </p>

    <p class="inline-flex items-end gap-1 font-bold" v-else>
      <span :class="[textSize, color]"><slot name="default" /></span>
      <span class="text-2xl font-thin text-dimmed"><slot name="unit" /></span>
    </p>
  </transition>
</template>
