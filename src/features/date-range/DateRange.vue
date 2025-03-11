<script setup lang="ts">
import { useDateRange } from './useDateRange'

const dateRange = useDateRange()
</script>

<template>
  <nav class="flex gap-5">
    <button
      v-for="(label, $interval) in dateRange.intervals"
      @click="dateRange.setInterval($interval)"
      :key="$interval"
      class="font-bold transition-colors duration-200"
      :class="[
        dateRange.interval.value === $interval
          ? 'text-clover dark:text-white'
          : 'text-midnight dark:text-titanium hover:(text-pear)',
      ]"
    >
      {{ $interval }}
    </button>
  </nav>
</template>
