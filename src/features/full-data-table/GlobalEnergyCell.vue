<script setup lang="ts">
import { formatValue } from '@/utils/number'
export type GlobalEnergyCellData = {
  sum_discharge_energy: number | null
  sum_charge_energy: number | null
}

defineProps<{
  data: GlobalEnergyCellData
}>()
</script>
<template>
  <td>
    <div class="flex flex-col gap-2">
      <UiTooltip tooltipText="Discharging" v-if="data.sum_discharge_energy">
        <div
          class="h-4 flex items-center gap-[10px] rounded bg-green-100 px-3 text-xs text-eos-forest"
        >
          <ArrowIcon class="w-[10px] -rotate-90" /><span
            >{{ formatValue(data.sum_discharge_energy) }} MWh</span
          >
        </div>
      </UiTooltip>

      <UiTooltip tooltipText="Charging" v-if="data.sum_charge_energy">
        <div class="h-4 flex items-center gap-2 rounded bg-yellow-100 px-3 text-xs">
          <ArrowIcon class="w-[10px] rotate-90" /><span
            >{{ formatValue(data.sum_charge_energy) }} MWh</span
          >
        </div>
      </UiTooltip>
    </div>
  </td>
</template>
