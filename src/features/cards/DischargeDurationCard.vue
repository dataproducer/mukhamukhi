<script setup lang="ts">
const { period } = withDefaults(defineProps<{ period?: 'day' | 'week' | 'month' }>(), {
  period: 'day',
})
const card = {
  title: 'Average Discharge Duration',
  value: 185,
  unit: '',
  graph: '/dummy/pie.png',
  stats: {},
}
</script>
<template>
  <ValueCard :card="card" :period="period">
    <template #stats>
      <ValueCardStat class="mt-2" dir="up" mode="blue">20% less than 4 hours</ValueCardStat>
      <ValueCardStat class="mt-2" dir="none" mode="green">18% 4-6 hours</ValueCardStat>
      <ValueCardStat class="mt-2" dir="none" mode="yellow">36% 6-10 hours</ValueCardStat>
      <ValueCardStat class="mt-2" dir="none" mode="yellow">26% greater than 10 hours</ValueCardStat>
    </template>
  </ValueCard>
</template>
