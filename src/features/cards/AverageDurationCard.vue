<script setup lang="ts">
import { formatValue } from '@/utils/number'

const props = defineProps<{
  averageDuration?: number
  lessThan4?: number
  between4And6?: number
  between6And10?: number
  greaterThan10?: number
  chartWidth?: number | string
  isLoading?: boolean
  size?: 'sm' | 'base'
}>()

// const card = computed(() => ({
//   title: 'Average Discharge Duration',
//   unit: 'Hours',
//   value: props.averageDuration !== null ? formatValue(props.averageDuration!, 2) : '',
//   stats: [
//     {
//       label: makeLabel(props.between4And6, '% 4-6 hours', props.isLoading),
//       bulletClass: 'bg-eos-greenery h-4',
//     },
//     {
//       label: makeLabel(props.between6And10, '% 6-10 hours', props.isLoading),
//       bulletClass: 'bg-clover h-4',
//     },
//     {
//       label: makeLabel(props.greaterThan10, '% 10+ hours', props.isLoading),
//       bulletClass: 'bg-eos-forest h-4',
//     },
//   ],
//   chart: {
//     component: 'donut-chart',
//     series: [
//       props.lessThan4 || 0,
//       props.between4And6 || 0,
//       props.between6And10 || 0,
//       props.greaterThan10 || 0,
//     ],
//     labels: ['< 4 hours', '4-6 hours', '6-10 hours', '10+ hours'],
//   },
// }))
</script>
<template>
  <Card :isLoading="isLoading" :size="size">
    <template #title>
      <CardTitle> Average Discharge Duration </CardTitle>
    </template>
    <template #value>
      <CardValue>
        <template #default> {{ formatValue(averageDuration!, 2) }} </template>
        <template #unit> Hours </template>
      </CardValue>
    </template>
    <template #stats>
      <CardStat>
        <template #bullet><CardBullet color="bg-eos-greenery h-4" /></template>
        <template #default> {{ props.between4And6 }}% 4-6 hours</template>
      </CardStat>
      <CardStat>
        <template #bullet><CardBullet color="bg-clover h-4" /></template>
        <template #default> {{ props.between6And10 }}% 6-10 hours</template>
      </CardStat>
      <CardStat>
        <template #bullet><CardBullet color="bg-eos-forest h-4" /></template>
        <template #default> {{ props.greaterThan10 }}% 10+ hours</template>
      </CardStat>
    </template>

    <template #chart>
      <div class="h-full max-w-[200px] w-full">
        <DonutChart
          :series="[
            props.lessThan4 || 0,
            props.between4And6 || 0,
            props.between6And10 || 0,
            props.greaterThan10 || 0,
          ]"
          :labels="['< 4 hours', '4-6 hours', '6-10 hours', '10+ hours']"
          :width="chartWidth || '50%'"
        />
      </div>
    </template>
  </Card>
</template>
