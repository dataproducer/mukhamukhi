<script setup lang="ts">
import { ref, computed } from 'vue'
import useChargeDischargeCard from './useChargeDischargeCard'
import { formatValue } from '@/utils/number'

const { chargeDischarge, storedEnergy, dischargeDuration, isLoading, error } =
  useChargeDischargeCard()
const mode = ref<'charge' | 'discharge'>('charge')
const card = {
  title: '',
  value: 352,
  unit: 'MWh',
  graph: '/dummy/pie.png',
  stats: {
    out: '875MWh global run-time hours',
    in: '582MWh discharge energy',
  },
}

const data = computed(() =>
  mode.value === 'charge'
    ? {
        main: formatValue(storedEnergy.value?.total_stored_energy || 0, 2),
        bullet: chargeDischarge.value?.global_charge_energy,
      }
    : {
        main: formatValue(dischargeDuration.value?.global_run_time || 0, 2),
        bullet: chargeDischarge.value?.global_discharge_energy,
      },
)
const button = computed(() => {
  return {
    text: mode.value === 'charge' ? 'Charging' : 'Discharging',
    color: mode.value === 'charge' ? 'bg-green-100' : 'bg-yellow-100',
    mode: mode.value === 'charge' ? '-rotate-90' : 'rotate-90',
  }
})
</script>

<template>
  <ValueCard :card="card" :isLoading="isLoading" v-if="!error">
    <template #title>
      <ValueCardTitle>Global Energy</ValueCardTitle>
      <button
        class="w-[120px] inline-flex translate-x-[16px] items-center gap-2 rounded-lg px-2 py-1 text-sm transition-all transition-duration-300"
        :class="[mode === 'charge' ? 'bg-green-100' : 'bg-yellow-100']"
        @click="mode = mode === 'charge' ? 'discharge' : 'charge'"
      >
        <span class="w-4">
          <ArrowIcon
            class="h-4 transform text-midnight transition-all transition-duration-300"
            :class="button.mode" /></span
        >{{ button.text }}
      </button>
    </template>
    <template #value>
      <ValueCardValue>{{ data.main }} <template #unit>MWh</template></ValueCardValue>
    </template>
    <template #stats>
      <ValueCardStat>
        <template #bullet>
          <ValueCardBullet
            :dir="mode === 'charge' ? 'in' : 'out'"
            class="h-4"
            :class="[button.color]"
          />
        </template>
        {{ data.bullet }} MWh global run-time hours
      </ValueCardStat>
    </template>
  </ValueCard>
</template>
