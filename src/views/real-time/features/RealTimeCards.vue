<script setup lang="ts">
import { computed, ref } from 'vue'
import CardWithIcon, { type CardWithIconType } from '@/components/Cards/CardWithIcon.vue'

import { useRealTimeSummary } from '@/api'
import { formatValue } from '@/utils/number'

const systemToggle = ref<'systems' | 'strings'>('systems')
const { data: realTimeSummary, isLoading } = useRealTimeSummary()

const formatMetric = (value: number | null | undefined, precision = 1) => {
  if (value === null || value === undefined) return '-'
  return `${formatValue(value, precision)}`
}

const systemCard = computed(() => {
  const activeSystems = realTimeSummary.value?.active_systems
  const totalSystems = realTimeSummary.value?.total_systems
  const activeStrings = realTimeSummary.value?.active_strings
  const totalStrings = realTimeSummary.value?.total_strings

  const isSystems = systemToggle.value === 'systems'
  const active = isSystems ? activeSystems : activeStrings
  const total = isSystems ? totalSystems : totalStrings
  const unit = isSystems ? 'Systems Online' : 'Strings Online'

  const hasValues = active !== null && active !== undefined && total !== null && total !== undefined
  const value = hasValues ? `${formatValue(active, 0)}/${formatValue(total, 0)}` : '--'

  return { value, unit }
})

type SummaryCard = { title: string; value: string; unit: string; icon: CardWithIconType }
const summaryCards = computed<SummaryCard[]>(() => {
  const summary = realTimeSummary.value

  return [
    {
      title: 'Discharge Energy',
      value: formatMetric(summary?.discharged_energy_today, 1),
      unit: 'MWh',
      icon: 'discharge',
    },
    {
      title: 'Stored Energy',
      value: formatMetric(summary?.total_stored_energy, 1),
      unit: 'MWh',
      icon: 'bolt',
    },
    {
      title: 'Cycles Today',
      value: formatMetric(summary?.cycles_today, 0),
      unit: 'Total Cycles',
      icon: 'cycle',
    },
    {
      title: 'State of Charge',
      value: formatMetric(summary?.fleet_avg_soc, 0),
      unit: '%',
      icon: 'charge',
    },
  ]
})

const toggleButtonClass = (value: 'systems' | 'strings') =>
  systemToggle.value === value ? 'bg-green-100 text-midnight' : 'bg-gray-100  text-midnight'
</script>

<template>
  <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
    <CardWithIcon icon="heartbeat" class="col-span-1" :isLoading="isLoading">
      <template #title> Systems </template>
      <template #value>{{ systemCard.value }}</template>
      <template #unit>{{ systemCard.unit }}</template>
      <template #toggle>
        <div class="">
          <div
            class="inline-flex overflow-hidden rounded-lg border border-border divide-x divide-border"
          >
            <button
              type="button"
              class="px-4 py-1 text-sm transition-all"
              :class="toggleButtonClass('systems')"
              @click="systemToggle = 'systems'"
            >
              Systems
            </button>
            <button
              type="button"
              class="px-4 py-1 text-sm transition-all"
              :class="toggleButtonClass('strings')"
              @click="systemToggle = 'strings'"
            >
              Strings
            </button>
          </div>
        </div>
      </template>
    </CardWithIcon>

    <CardWithIcon
      v-for="card in summaryCards"
      :key="card.title"
      :icon="card.icon"
      class="col-span-1"
      :isLoading="isLoading"
    >
      <template #title>{{ card.title }}</template>
      <template #value>{{ card.value }}</template>
      <template #unit>{{ card.unit }}</template>
    </CardWithIcon>
  </div>
</template>
