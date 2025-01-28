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

// Ring Chart
//const { data: radialData, isLoading: isRadialLoadings } = useRadialChartData()
// const dateRange = useDateRange()

// function createSeries(data: any) {
//   const parseDate = d3.timeParse('%Y-%m-%d %H:%M:%S')
//   const formatDate =
//     dateRange.interval.value === 'Last day' ? d3.timeFormat('%H:%M:%S') : d3.timeFormat('%Y-%m-%d')

//   // data.forEach((d: any) => {
//   //   d.Date = parseDate(d.datetime)
//   //   d.Value = +d.value
//   // })

//   // const series = {
//   //   data,
//   //   label: 'Series Label',
//   //   x: (d: any) => d.Date,
//   //   y: (d: any) => d.Value,
//   //   plotType: 'LINE_AREA',
//   //   plotRatio: 0.2,
//   //   dataTipLabels: (d: any, datum: any) => [
//   //     'Value: ' + d3.format(',.2f')(datum.Value),
//   //     formatDate(datum.Date),
//   //   ],
//   // }

//   // return [series]
// }

// const chartProps = computed(() => [
//   { series: createSeries(data) },
//   { outerRadius: '50%' },
//   { innerRadius: 100 },
//   { xTickCount: 24 },
//   { dateRange: () => [new Date('12/23/2006'), new Date('12/28/2006')] },
// ])

// const chartStyles = ref([
//   { 'gutter-fill': '#AAA' },
//   { 'gutter-fill-opacity': 0.15 },
//   { 'series-label-color': '#000' },
// ])
// const chartEvents = ref([])
// const chartWatchers = ref([])
</script>
<template>
  <div class="mt-8 h-full w-full flex gap-8">
    <div class="h-full min-w-[330px] w-[330px] flex flex-col gap-8 overflow-auto">
      <SystemsCard
        :systems="data?.system_count"
        :blocks="data?.block_count"
        :customers="data?.customer_count"
        :isLoading="isLoading"
      />
      <NameplateEnergyCard
        :sum="data?.nameplate_sum"
        :total="data?.total_stored_energy"
        :isLoading="isLoading"
      />
      <GlobalEnergyCard
        :charging="data?.global_charge_energy"
        :discharging="data?.global_discharge_energy"
        :globalRuntime="data?.global_run_time_hours"
        :isLoading="isLoading"
      />
      <AverageDurationCard
        :averageDuration="data?.average_discharge_duration"
        :lessThan4="data?.discharge_percentage_less_4"
        :between4And6="data?.discharge_percentage_between_4_6"
        :between6And10="data?.discharge_percentage_between_6_10"
        :greaterThan10="data?.discharge_percentage_greater_10"
        :isLoading="isLoading"
      />
    </div>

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
