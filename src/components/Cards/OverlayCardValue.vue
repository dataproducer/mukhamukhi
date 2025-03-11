<script setup lang="ts">
import { computed } from 'vue'
import { useLoadingState } from '@/composables/useLoadingState'

const props = withDefaults(
  defineProps<{
    size?: 'base' | 'sm'
    color?: string
  }>(),
  {
    size: 'base',
    mode: 'text-white',
  },
)

const isLoading = useLoadingState()

const textSize = computed(() => (props.size === 'base' ? 'text-5xl' : 'text-4xl'))
</script>
<template>
  <transition name="fade" mode="out-in">
    <p class="inline-flex items-end gap-1 font-bold" :class="[textSize]" v-if="isLoading">
      <span class="skeleton w-20" :class="[textSize]">&nbsp;</span
      ><span class="skeleton w-8 text-base">&nbsp;</span>
    </p>

    <p class="inline-flex items-end gap-1 font-bold" v-else>
      <span :class="[textSize, color]"><slot name="default" /></span
      ><span class="text-base font-normal"><slot name="unit" /></span>
    </p>
  </transition>
</template>
