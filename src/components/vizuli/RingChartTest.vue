<script lang="ts" setup>
import { ref } from 'vue'
// import VizulyRingChart from './VizulyRingChart.vue'
import Data from '@/assets/ringchart_data.json'
import * as d3 from 'd3'
function createSeries(data: any) {
  const laTemps: any[] = []
  const pollution = data.pollution
  const calfire = data.calfire
  const drought = data.drought

  data.temps.forEach((d: any, i: number) => {
    if (i % 2 === 0) {
      d.Date = new Date(d.Date)
      laTemps.push(d)
    }
  })

  pollution.forEach((d: any) => {
    d.Date = new Date(d.Date)
  })

  calfire.forEach((d: any) => {
    d.StartDate = new Date(d.StartDate)
    d.EndDate = new Date(d.EndDate)
  })

  drought.forEach((d: any) => {
    d.Date = new Date(d.ValidEnd)
  })

  const tempSeries = {
    data: laTemps,
    label: 'Temps',
    x: (d: any) => d.Date,
    y: (d: any) => [d.TempMax],
    plotType: 'BAR_STACKED',
    valueRange: (series: any) => [
      d3.min(series.data, (d: any, i: number) => d3.sum(series.y(d, i))),
      d3.max(series.data, (d: any, i: number) => d3.sum(series.y(d, i))),
    ],
    plotRatio: 0.35,
    dataTipLabels: (d: any, datum: any) => [
      'Low: ' + d3.format(',')(Math.round(datum.TempMin)) + '°F',
      'High: ' + d3.format(',')(Math.round(datum.TempMax)) + '°F',
      d3.timeFormat('%b %d, %Y')(datum.Date),
    ],
  }

  const pollutionSeries = {
    data: pollution,
    label: 'Pollution',
    x: (d: any) => d.Date,
    y: (d: any) => d.AQI,
    plotType: 'LINE_AREA',
    plotRatio: 0.2,
    dataTipLabels: (d: any, datum: any) => [
      'Particulate: ' + d3.format(',.2f')(datum.PM2_5),
      'Air Quality Index: ' + d3.format(',.2f')(datum.AQI),
      d3.timeFormat('%b %Y')(datum.Date),
    ],
  }

  const droughtSeries = {
    data: drought,
    label: 'Drought',
    x: (d: any) => d.Date,
    y: (d: any) => [d.D0, d.D1, d.D2, d.D3, d.D4],
    plotType: 'BAR_STACKED',
    valueRange: (series: any) => [
      0,
      d3.max(series.data, (d: any, i: number) => d3.sum(series.y(d, i))),
    ],
    plotRatio: 0.25,
    dataTipLabels: (d: any, datum: any) => [
      'No Drought: ' + d3.format(',')(Math.round(datum.None)) + ' Acres',
      '<div style="text-align:left, width:120px, margin:0px auto">' +
        'L0: ' +
        d3.format(',')(Math.round(datum.D0)) +
        ' Acres <br>' +
        'L1: ' +
        d3.format(',')(Math.round(datum.D1)) +
        ' Acres <br>' +
        'L2: ' +
        d3.format(',')(Math.round(datum.D2)) +
        ' Acres <br>' +
        'L3: ' +
        d3.format(',')(Math.round(datum.D3)) +
        ' Acres <br>' +
        'L4: ' +
        d3.format(',')(Math.round(datum.D4)) +
        ' Acres <br>' +
        '</div>',
      d3.timeFormat('%b %Y')(datum.Date),
    ],
  }

  const fireSeries = {
    data: calfire.filter((d: any) => d.Acres > 1000),
    label: 'Fires',
    x: (d: any) => d.StartDate,
    y: (d: any) => d.Acres,
    valueRange: (series: any) => [0, d3.max(series.data, (d: any) => d.Acres)],
    plotType: 'SCATTER',
    plotRatio: 0.21,
    scale: d3.scalePow().exponent(0.5),
    dataTipLabels: (d: any, datum: any) => [
      datum.Name + ' Fire',
      d3.format(',')(datum.Acres) + ' Acres Burned',
      d3.timeFormat('%b %Y')(datum.StartDate),
    ],
  }

  return [tempSeries, pollutionSeries, droughtSeries, fireSeries]
}

// const data24 = {
//   calfire: Data.calfire.slice(1000, 1024),
//   drought: Data.drought.slice(1000, 1024),
//   pollution: Data.pollution.slice(1000, 1024),
//   temps: Data.temps.slice(1000, 1024),
// }

// const data7 = {
//   calfire: Data.calfire.slice(0, 7),
//   drought: Data.drought.slice(0, 7),
//   pollution: Data.pollution.slice(0, 7),
//   temps: Data.temps.slice(0, 7),
// }

// const data30 = {
//   calfire: Data.calfire.slice(0, 30),
//   drought: Data.drought.slice(0, 30),
//   pollution: Data.pollution.slice(0, 30),
//   temps: Data.temps.slice(0, 30),
// }

const ringChartSeries = createSeries(Data)

const vizProps = ref([
  { series: ringChartSeries },
  { outerRadius: '50%' },
  { innerRadius: 100 },
  { xTickCount: 24 },
  { dateRange: () => [new Date('12/23/2006'), new Date('12/28/2006')] },
])

const vizStyles = ref([
  { 'gutter-fill': '#AAA' },
  { 'gutter-fill-opacity': 0.15 },
  { 'series-label-color': '#000' },
])

const vizEvents = ref([
  // { mouseover: () => console.log('RingChart.onMouseOver') },
  // { mouseout: () => console.log('RingChart.onMouseOut') },
])

const vizWatchers = ref([
  // { series: () => console.log('RingChart.onChange - series') },
  // { height: () => console.log('RingChart.onChange - height') },
])
</script>

<template>
  <VizulyRingChart
    class="Vizuly-component"
    v-bind:properties="vizProps"
    v-bind:styles="vizStyles"
    v-bind:events="vizEvents"
    v-bind:watchers="vizWatchers"
  >
  </VizulyRingChart>
</template>
