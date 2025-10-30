<script setup lang="ts">
import { formatValue } from '@/utils/number'

const props = defineProps<{
  average?: number
  min?: number
  max?: number
  title?: string
  unit?: string
  isLoading: boolean
  color?: string
  size?: 'sm' | 'base'
}>()
</script>
<template>
  <Card :isLoading="isLoading">
    <template #title>
      <div class="flex items-center gap-2">
        <div class="text-lg font-bold">{{ props.title || 'SoC' }}</div>
        <UiTooltip
          :tooltip-text="
            props.title === 'SoH'
              ? 'State of Health - shows the current state of health based on the most recent telemetry reading.'
              : 'State of Charge - shows the current state of charge based on the most recent telemetry reading.'
          "
          class="max-w-[300px]"
        >
          <InfoIcon class="h-5 w-5" />
        </UiTooltip>
      </div>
    </template>
    <template #value>
      <CardValue :color="color">
        <template #default> {{ formatValue(props.average || 0, 2) }} </template>
        <template #unit> {{ props.unit || '%' }} </template>
      </CardValue>
    </template>
    <template #stats>
      <CardStat>
        <template #bullet><CardBullet color="bg-clover" /></template>
        <template #default>{{ formatValue(props.min || 0, 2) }} % min</template>
      </CardStat>
      <CardStat>
        <template #bullet><CardBullet color="bg-pear" /></template>
        <template #default>{{ formatValue(props.max || 0, 2) }} % max</template>
      </CardStat>
    </template>
  </Card>
</template>
