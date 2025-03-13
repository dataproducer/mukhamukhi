<script setup lang="ts">
import { formatValue } from '@/utils/number'

const props = defineProps<{
  averageDuration?: number
  lessThan4?: number
  between4And6?: number
  between6And10?: number
  greaterThan10?: number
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
      </CardValue>
    </template>
    <template #stats>
      <OverlayCardStat>
        <template #bullet><CardBullet color="bg-eos-greenery h-4" /></template>
        <template #default> {{ props.between4And6 }}% 4-6 hours</template>
      </OverlayCardStat>
      <OverlayCardStat>
        <template #bullet><CardBullet color="bg-clover h-4" /></template>
        <template #default> {{ props.between4And6 }}% 6-10 hours</template>
      </OverlayCardStat>
      <OverlayCardStat>
        <template #bullet><CardBullet color="bg-eos-forest h-4" /></template>
        <template #default> {{ props.between4And6 }}% 10+ hours</template>
      </OverlayCardStat>
    </template>

    <template #chart>
      <div class="absolute right-0 top-2 h-[152px] max-w-[200px] w-[calc(100%-220px)] flex">
        <div class="h-full w-full flex-grow text-right">
          <DonutChart
            :series="[
              props.lessThan4 || 0,
              props.between4And6 || 0,
              props.between6And10 || 0,
              props.greaterThan10 || 0,
            ]"
            :labels="['< 4 hours', '4-6 hours', '6-10 hours', '10+ hours']"
          />
        </div>
      </div>
    </template>
  </Card>
</template>
