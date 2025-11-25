<script setup lang="ts">
import DateInterval from '@/features/date-interval/DateInterval.vue'
import SystemsTable from './components/SystemsTable.vue'
import GenericCard from '@/features/cards/GenericCard.vue'
import { useFleetCycleSummary } from '@/api/fleet/useFleetCycleSummary'

import { formatEffiency } from '@/utils/number'

const { data, isLoading } = useFleetCycleSummary()
</script>
<template>
  <NavBar>
    <DateInterval />
  </NavBar>
  <FlexLayout class="contained grow gap-9 pt-8">
    <div class="min-h-[169px] w-full flex gap-4 overflow-hidden">
      <GenericCard
        title="Discharge Energy"
        :value="data?.total_discharged_energy ?? 0"
        unit="kWh"
        :isLoading="isLoading"
        class="w-full max-w-[250px]"
      />
      <GenericCard
        title="Average Discharge Duration"
        :value="data?.avg_charging_duration_hours ?? `00:00:00`"
        unit="Hrs"
        :isLoading="isLoading"
        class="w-full max-w-[250px]"
      />
      <GenericCard
        title="Average Temperature"
        :value="data?.avg_temperature ?? `-`"
        unit="°C"
        :isLoading="false"
        class="w-full max-w-[250px]"
      />
      <GenericCard
        title="0-100-0 RTE %"
        :value="formatEffiency(data?.avg_efficiency)"
        unit="%"
        :isLoading="isLoading"
        class="w-full max-w-[250px]"
      />
      <GenericCard
        title="20-80-20 RTE %"
        :value="formatEffiency(data?.avg_efficiency_208020)"
        unit="%"
        :isLoading="isLoading"
        class="w-full max-w-[250px]"
      />
    </div>
    <div class="w-full flex grow flex-col overflow-hidden">
      <SystemsTable />
    </div>
  </FlexLayout>
</template>
