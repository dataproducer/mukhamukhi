<script setup lang="ts">
import { TimeSnapTimeline } from '@/components/TimelineRangePicker'

const start = new Date('2025-01-01T00:00:00')
const end = new Date('2025-01-07T23:59:59')
</script>

<template>
  <div class="w-full h-full">
    <TimeSnapTimeline :start="start" :end="end" />
  </div>
</template>
