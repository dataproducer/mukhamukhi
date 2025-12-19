<script setup lang="ts">
import DateInterval from '@/features/date-interval/DateInterval.vue'
import SystemsTable from './components/SystemsTable.vue'
import GenericCard from '@/features/cards/GenericCard.vue'
import { useFleetCycleSummary } from '@/api/fleet/useFleetCycleSummary'

const { data, isLoading } = useFleetCycleSummary()
</script>
<template>
  <NavBar>
    <DateInterval />
  </NavBar>
  <FlexLayout class="contained grow gap-9 pt-8">
    <div class="min-h-[90px] w-full flex gap-4 overflow-hidden">
      <GenericCard
        title="Discharge Energy"
        :value="data?.total_discharged_energy ?? '-'"
        unit="kWh"
        :isLoading="isLoading"
        icon="discharge"
        class="basis-1/5"
      />
      <GenericCard
        title="Avg. Discharge Duration"
        :value="data?.avg_charging_duration_hours ?? `00:00:00`"
        unit="Hrs"
        :isLoading="isLoading"
        icon="time"
        class="basis-1/5"
      />
      <GenericCard
        title="Avg. Temperature"
        :value="data?.avg_temperature ?? `-`"
        unit="°C"
        :isLoading="isLoading"
        icon="temp"
        class="basis-1/5"
      />
      <GenericCard
        title="0-100-0 RTE"
        :value="data?.avg_efficiency ?? '-'"
        unit="%"
        :isLoading="isLoading"
        icon="power"
        class="basis-1/5"
      />
      <GenericCard
        title="Plateau RTE"
        :value="data?.avg_plateau_energy_efficiency ?? '-'"
        unit="%"
        :isLoading="isLoading"
        icon="power"
        class="basis-1/5"
      />
    </div>
    <div class="w-full flex grow flex-col overflow-hidden">
      <SystemsTable />
    </div>
  </FlexLayout>
</template>
