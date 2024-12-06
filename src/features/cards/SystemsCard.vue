<script setup lang="ts">
// import { computed } from 'vue'
import { useRequest } from '@/composables/useRequest'

type SystemCount = [{ count: number }]

const { data } = await useRequest<SystemCount, null>()({
  method: 'get',
  url: '/vw_system?select=count',
})

// const card = computed(() => ({
//   title: 'Systems',
//   value: 2,
//   unit: '',
//   graph: '/dummy/pie.png',
//   stats: {
//     in: '3,817 deployed',
//     out: '673 active',
//   },
// }))
</script>
<template>
  <div>
    {{ data }}
  </div>
  <!-- <ValueCard :card="card" /> -->
</template>
