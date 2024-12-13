<script setup lang="ts">
import { useOverview } from '@/features/overview/useOverview'
import {
  SystemsCard,
  GlobalEnergyCard,
  AverageDurationCard,
  NameplateEnergyCard,
} from '@/features/cards'

const { data, isLoading } = useOverview()
</script>
<template>
  <div class="h-full w-full flex gap-12">
    <div class="h-full min-w-[330px] w-[330px] flex flex-col gap-12 overflow-auto">
      <SystemsCard
        :systems="data?.system_count"
        :blocks="data?.block_count"
        :customers="data?.customer_count"
        :isLoading="isLoading"
      />
      <NameplateEnergyCard
        :sum="data?.nameplate_sum"
        :total="data?.total_stored_energy"
        :isLoading="isLoading"
      />
      <GlobalEnergyCard
        :charging="data?.global_charge_energy"
        :discharging="data?.global_discharge_energy"
        :globalRuntime="data?.global_run_time_hours"
        :isLoading="isLoading"
      />
      <AverageDurationCard
        :averageDuration="data?.average_discharge_duration"
        :lessThan4="data?.discharge_percentage_less_4"
        :between4And6="data?.discharge_percentage_between_4_6"
        :between6And10="data?.discharge_percentage_between_6_10"
        :greaterThan10="data?.discharge_percentage_greater_10"
        :isLoading="isLoading"
      />
    </div>

    <div class="w-full flex justify-center p-10">
      <div class="aspect-square h-full h-full max-h-full max-w-full"><RingChartTest /></div>
    </div>
  </div>
</template>
