<script setup lang="ts">
// import { ref, computed } from 'vue'
// import { ArrowPathIcon } from '@heroicons/vue/24/outline'

import DischargeEnergyCmp from './features/DischargeEnergyCmp.vue'
import DischargePowerChart from './features/DischargePowerChart.vue'
import RealTimeCards from './features/RealTimeCards.vue'
import RealTimeTable from './features/RealTimeTable.vue'
// import { formatTimeAgo } from '@/utils/time'

// const clientFilter = ref('all')
// const statusFilter = ref('all')
// const lastUpdated = ref(new Date())

// const clients = [
//   { label: 'All Clients', value: 'all' },
//   { label: 'Duke Energy', value: 'duke' },
//   { label: 'PSE&G', value: 'pseg' },
//   { label: 'Caldwell', value: 'caldwell' },
// ]

// const statuses = [
//   { label: 'All Statuses', value: 'all' },
//   { label: 'Charging', value: 'charging' },
//   { label: 'Resting', value: 'resting' },
//   { label: 'Discharging', value: 'discharging' },
// ]

// const lastUpdatedLabel = computed(() => formatTimeAgo(lastUpdated.value))
</script>

<template>
  <div class="max-h-full flex grow flex-col overflow-hidden pb-8">
    <div class="border-b border-border px-11 py-6">
      <div class="flex items-end justify-between">
        <div class="">
          <h1 class="text-2xl font-bold">Real-Time System Status</h1>
          <p class="text-sm leading-normal">Monitoring active systems across all regions</p>
        </div>

        <!-- <div
          class="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1.5 text-sm"
          :title="`${new Date(lastUpdated).toLocaleDateString()} ${new Date(lastUpdated).toLocaleTimeString()}`"
        >
          <ArrowPathIcon class="size-4" />
          <span>Last updated {{ lastUpdatedLabel }}</span>
        </div> -->
      </div>
    </div>

    <div class="flex grow flex-col space-y-8 overflow-auto px-11 py-6">
      <!-- <div class="flex flex-wrap items-center gap-4">
        <span class="text-xs font-semibold uppercase text-gray-500">Filter by:</span>
        <Select :options="clients" v-model="clientFilter" label="Client" placeholder="Client" />
        <Select :options="statuses" v-model="statusFilter" label="Status" placeholder="Status" />
      </div> -->

      <RealTimeCards />

      <div class="grid gap-4 lg:grid-cols-2">
        <DischargePowerChart />
        <DischargeEnergyCmp />
      </div>

      <div class="py-2">
        <RealTimeTable />
      </div>
    </div>
  </div>
</template>
