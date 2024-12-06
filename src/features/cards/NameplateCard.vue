<script setup lang="ts">
const { period } = withDefaults(defineProps<{ period?: 'day' | 'week' | 'month' }>(), {
  period: 'day',
})
const card = {
  title: 'Nameplate Energy',
  value: 352,
  unit: 'MWh',
  graph: '/dummy/pie.png',
}
</script>
<template>
  <ValueCard :card="card" :period="period" />
</template>
