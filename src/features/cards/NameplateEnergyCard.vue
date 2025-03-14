<script setup lang="ts">
import { formatValue } from '@/utils/number'

defineProps<{
  sum?: number
  total?: number
  isLoading: boolean
  size?: 'sm' | 'base'
}>()

// const card = computed(() => ({
//   title: 'Nameplate Energy',
//   value: props.sum !== undefined ? formatValue(props.sum, 2) : undefined,
//   unit: 'MWh',
//   stats: [
//     {
//       label: Math.round(Number(props.total)) + ' MWh total stored energy',
//       bulletClass: 'bg-green-100 h-4',
//       icon: 'arrow',
//       iconClass: 'rotate-90',
//     },
//   ],
// }))
</script>
<template>
  <Card :isLoading="isLoading">
    <template #title>
      <CardTitle> Nameplate Energy </CardTitle>
    </template>
    <template #value>
      <CardValue>
        <template #default> {{ sum ? formatValue(sum, 0) : '' }} </template>
        <template #unit> MWh </template>
      </CardValue>
    </template>
    <template #stats v-if="total">
      <CardStat>
        <template #bullet><CardBullet color="bg-clover" dir="out" /></template>
        <template #default
          ><span class="whitespace-normal"
            >{{ formatValue(total, 0) }} MWh total stored energy</span
          ></template
        >
      </CardStat>
    </template>
  </Card>
</template>
