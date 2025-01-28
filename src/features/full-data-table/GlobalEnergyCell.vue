<script setup lang="ts">
export type GlobalEnergyCellData = {
  discharge_energy: string | number | null
  charge_energy: string | number | null
}

defineProps<{
  data: GlobalEnergyCellData
}>()
</script>
<template>
  <td>
    <div class="flex flex-col gap-2">
      <UiTooltip tooltipText="Discharging" v-if="data.discharge_energy">
        <div
          class="h-4 flex items-center gap-[10px] rounded bg-green-100 px-3 text-xs text-eos-forest"
        >
          <ArrowIcon class="w-[10px] -rotate-90" /><span>{{ data.discharge_energy }} MWh</span>
        </div>
      </UiTooltip>

      <UiTooltip tooltipText="Charging" v-if="data.charge_energy">
        <div class="h-4 flex items-center gap-2 rounded bg-yellow-100 px-3 text-xs">
          <ArrowIcon class="w-[10px] rotate-90" /><span>{{ data.charge_energy }} MWh</span>
        </div>
      </UiTooltip>
    </div>
  </td>
</template>
