<script setup lang="ts">
const cards = [
  {
    title: 'Customers',
    value: 185,
    unit: '',
    graph: '/dummy/line.png',
    stats: {
      variance: 4,
      up: '182 active',
      down: '3 offline',
    },
  },
  {
    title: 'Systems',
    value: 4490,
    unit: '',
    graph: '/dummy/pie.png',
    stats: {
      variance: 24,
      in: '3,817 deployed',
      out: '673 active',
    },
  },
  {
    title: 'Installed Nameplate Energy',
    value: 352,
    unit: 'MWh',
    graph: '/dummy/bars.png',
    stats: {
      variance: -12,
      up: '182 active',
      down: '3 offline',
    },
  },
  {
    title: 'Total Stored Energy',
    value: 19.28,
    unit: 'MWh',
    graph: '/dummy/radial.png',
    stats: {
      variance: 4,
      up: '182 active',
      down: '3 offline',
    },
  },
  {
    title: 'Customers',
    value: 185,
    unit: '',
    graph: '/dummy/line.png',
    stats: {
      variance: 4,
      up: '182 active',
      down: '3 offline',
    },
  },
  {
    title: 'Systems',
    value: 4490,
    unit: '',
    graph: '/dummy/pie.png',
    stats: {
      variance: 24,
      in: '3,817 deployed',
      out: '673 active',
    },
  },
  {
    title: 'Installed Nameplate Energy',
    value: 352,
    unit: 'MWh',
    graph: '/dummy/bars.png',
    stats: {
      variance: -12,
      up: '182 active',
      down: '3 offline',
    },
  },
  {
    title: 'Total Stored Energy',
    value: 19.28,
    unit: 'MWh',
    graph: '/dummy/radial.png',
    stats: {
      variance: 4,
      up: '182 active',
      down: '3 offline',
    },
  },
  {
    title: 'Customers',
    value: 185,
    unit: '',
    graph: '/dummy/line.png',
    stats: {
      variance: 4,
      up: '182 active',
      down: '3 offline',
    },
  },
]
</script>
<template>
  <div class="h-full w-full flex items-center justify-center">
    <div class="grid grid-cols-3 gap-16">
      <ValueCard v-for="(card, ndx) in cards" :key="ndx" :card="card" period="day" />
    </div>
  </div>
</template>
