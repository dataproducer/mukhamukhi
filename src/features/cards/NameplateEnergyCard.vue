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
      <div class="flex items-center gap-2">
        <div class="text-lg font-bold">Nameplate Energy</div>
        <UiTooltip
          tooltip-text="Show the rated capacity and current stored energy based on the latest SoC reading"
          class="max-w-[300px]"
        >
          <InfoIcon class="h-5 w-5" />
        </UiTooltip>
      </div>
    </template>
    <template #value>
      <CardValue>
        <template #default> {{ sum ? formatValue(sum, 2) : '' }} </template>
        <template #unit> MWh </template>
      </CardValue>
    </template>
    <template #stats v-if="total">
      <CardStat>
        <template #bullet><CardBullet color="bg-clover" dir="out" /></template>
        <template #default
          ><span class="whitespace-normal"
            >{{ formatValue(total, 2) }} MWh total stored energy</span
          ></template
        >
      </CardStat>
    </template>
  </Card>
</template>
