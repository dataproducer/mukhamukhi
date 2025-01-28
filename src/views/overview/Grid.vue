<script setup lang="ts">
import type { Card } from '@/components/ValueCard/types'

const cards = [] as Card[]
</script>
<template>
  <div class="h-full w-full flex items-center justify-center">
    <div class="grid grid-cols-3 gap-16">
      <ValueCard v-for="(card, ndx) in cards" :key="ndx" :card="card" period="day" />
    </div>
  </div>
</template>
