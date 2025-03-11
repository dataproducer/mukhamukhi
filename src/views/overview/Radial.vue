<script setup lang="ts">
import { useFleetSummary } from '@/api'
// import { useDateRange } from '@/features/date-range/useDateRange'
import {
  SystemsCard,
  GlobalEnergyCard,
  AverageDurationCard,
  NameplateEnergyCard,
} from '@/features/cards'

// import * as d3 from 'd3'

const { data, isLoading } = useFleetSummary()
</script>
<template>
  <div class="mt-8 h-full w-full flex gap-8">
    <div class="h-full min-w-[330px] w-[330px] flex flex-col gap-8 overflow-auto"></div>

    <div class="w-full flex justify-center px-10">
      <div class="aspect-square h-[80%] h-[80%] max-h-[80%] max-w-[80%]">
        <!-- <VizulyRingChart
          class="Vizuly-component"
          v-bind:properties="chartProps"
          v-bind:styles="chartStyles"
          v-bind:events="chartEvents"
          v-bind:watchers="chartWatchers"
        >
        </VizulyRingChart> -->
      </div>
    </div>
  </div>
</template>
