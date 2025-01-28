<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import { usePbuSummary, usePbuTrends } from '@/api'

import { TempCard, PowerCard, SocCard } from '@/features/cards'

const route = useRoute()
const pbuId = computed(() => Number(route.params.pbuId))
const stringId = computed(() => Number(route.params.stringId))

const { data: summary, isLoading: isSummaryLoading } = usePbuSummary(stringId, pbuId)

const { trends, isLoading: isTrendsLoading } = usePbuTrends(pbuId, stringId)
</script>
<template>
  <FlexLayout class="flex-grow gap-4">
    <div class="min-h-[169px] w-full flex gap-4 overflow-hidden">
      <TempCard
        :temp="summary?.temp_avg"
        :min="summary?.temp_min"
        :max="summary?.temp_max"
        :isLoading="isSummaryLoading"
        size="sm"
        class="w-[20%] flex-1"
      />
      <!-- TODO check if this cards are valid-->
      <!-- <GlobalEnergyCard
        :charging="summary?.global_charge_energy"
        :discharging="summary?.global_discharge_energy"
        :globalRuntime="summary?.global_run_time_hours"
        :isLoading="isSummaryLoading"
        size="sm"
        class="w-[20%] flex-1"
      /> -->
      <PowerCard
        :power="summary?.pbu_power"
        :active="summary?.pbu_active_count"
        :inactive="summary?.pbu_offline_count"
        :isLoading="isSummaryLoading"
        size="sm"
        class="w-[20%] flex-1"
      />
      <SocCard
        :average="summary?.average_soc"
        :min="summary?.minimum_soc"
        :max="summary?.maximum_soc"
        :isLoading="isSummaryLoading"
        size="sm"
        class="w-[20%] flex-1"
      />
      <!-- TODO check if this cards are valid-->
      <!-- <EventsCard
        :events="summary?.event_count"
        :faults="summary?.fault_event_count"
        :warnings="summary?.warning_event_count"
        :isLoading="isSummaryLoading"
        size="sm"
        class="w-[20%] flex-1"
      /> -->
    </div>

    <TrendChart
      class="max-h-full flex-grow overflow-hidden"
      :data="trends"
      :is-loading="isTrendsLoading"
      :metrics="['temp', 'soc', 'power', 'duration']"
    />
  </FlexLayout>
</template>
