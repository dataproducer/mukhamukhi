<script setup lang="ts">
import { computed } from 'vue'
import useSystemCard from './useSystemCard'

const { systems, customers, blocks, isLoading, error } = useSystemCard()

const card = computed(() => ({
  title: 'Systems',
  value: systems.value,
}))
</script>
<template>
  <ValueCard :card="card" :isLoading="isLoading" v-if="!error">
    <template #stats>
      <ValueCardStat class="mt-2">
        <template #bullet><ValueCardBullet class="h-4 bg-green-100" dir="none" /></template>
        {{ customers }} customers</ValueCardStat
      >
      <ValueCardStat class="mt-2" dir="none" mode="yellow">
        <template #bullet><ValueCardBullet class="h-4 bg-yellow-100" dir="none" /></template>
        {{ blocks }} blocks</ValueCardStat
      >
    </template>
  </ValueCard>
</template>
