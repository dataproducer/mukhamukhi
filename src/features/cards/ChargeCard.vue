<script setup lang="ts">
import { formatValue } from '@/utils/number'
const card = {
  title: 'Global Charge/Discharge Energy',
  value: 352,
  unit: 'MWh',
  graph: '/dummy/pie.png',
  stats: {
    out: '875MWh global run-time hours',
    in: '582MWh discharge energy',
  },
}
</script>

<template>
  <ValueCard :card="card">
    <template #value>
      <div class="w-full">
        <ValueCardValue class="pt-3">
          <template #default>{{ formatValue(1928) }}</template>
          <template #unit>MWh</template>
        </ValueCardValue>

        <ValueCardBadge :dir="'in'" :mode="'green'" stat="Discharging" class="mt-1" />

        <ValueCardValue class="pt-3">
          <template #default>{{ formatValue(1928) }}</template>
          <template #unit>MWh</template>
        </ValueCardValue>

        <ValueCardBadge :dir="'out'" :mode="'yellow'" stat="Charging" class="mb-2 mt-1" />
      </div>
    </template>
  </ValueCard>
</template>
