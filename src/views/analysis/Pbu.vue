<script setup lang="ts">
import { computed } from 'vue'

import { usePbuSummary, usePbuTrends } from '@/api'

import { TempCard, PowerCard, SocCard } from '@/features/cards'
import { useRoute } from 'vue-router'
import { useSwitchView } from '@/features/switch-view'
import { PbuPlot } from '@/features/plots'

const route = useRoute()
const { view } = useSwitchView()

const stringId = computed(
  () =>
    Number(
      Array.isArray(route.params.stringId) ? route.params.stringId[0] : route.params.stringId,
    ) || 0,
)
const pbuId = computed(
  () => Number(Array.isArray(route.params.pbuId) ? route.params.pbuId[0] : route.params.pbuId) || 0,
)

const { data: summary, isLoading: isSummaryLoading } = usePbuSummary(stringId, pbuId)

const { trends, isLoading: isTrendsLoading } = usePbuTrends(pbuId, stringId)
</script>
<template>
  <FlexLayout class="grow gap-4">
    <div class="min-h-[169px] w-full flex gap-4 overflow-hidden" v-if="view !== 'plot'">
      <TempCard
        :temp="summary?.avg_temp"
        :min="summary?.min_temp"
        :max="summary?.max_temp"
        :isLoading="isSummaryLoading"
        size="sm"
        class="w-[20%] flex-1"
      />
      <PowerCard
        :power="summary?.pbu_power"
        :active="summary?.count_active_pbu"
        :inactive="summary?.count_offline_pbu"
        :isLoading="isSummaryLoading"
        size="sm"
        class="w-[20%] flex-1"
      />
      <SocCard
        :average="summary?.avg_soc"
        :min="summary?.min_soc"
        :max="summary?.max_soc"
        :isLoading="isSummaryLoading"
        size="sm"
        class="w-[20%] flex-1"
      />
    </div>

    <div class="w-full flex grow flex-col overflow-hidden">
      <TrendChart
        v-if="view !== 'plot'"
        class="max-h-full grow overflow-hidden"
        :data="trends"
        :is-loading="isTrendsLoading"
        :measurements="['temp', 'soc', 'voltage', 'power']"
        :measurement-labels="{ power: 'Power(kW)' }"
        :metric-labels="{
          temp: { avg: 'Temperature' },
          soc: { avg: 'SoC (%)' },
          voltage: { avg: 'Voltage (V)' },
          current: { avg: 'Temperature (°C)' },
          power: { avg: 'Power (kW)' },
        }"
      />

      <PbuPlot v-if="view === 'plot'" />
    </div>
  </FlexLayout>
</template>
