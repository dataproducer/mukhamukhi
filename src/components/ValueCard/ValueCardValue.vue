<script setup lang="ts">
import { useLoadingState } from '@/composables/useLoadingState'

const isLoading = useLoadingState()
</script>
<template>
  <transition name="fade" mode="out-in">
    <p class="inline-flex items-end gap-1 text-5xl font-bold" v-if="isLoading">
      <span class="skeleton h-10 w-40">&nbsp;</span
      ><span class="skeleton w-8 text-base">&nbsp;</span>
    </p>

    <p class="inline-flex items-end gap-1 text-5xl font-bold" v-else>
      <span><slot name="default" /></span
      ><span class="text-base font-normal"><slot name="unit" /></span>
    </p>
  </transition>
</template>
