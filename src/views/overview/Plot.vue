<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { greenery, forest, pear } from '@/config/colors'
import { searchByValue } from '@/components/DataTable'
import type { FilterItem } from '@/components/DataTable/types'

const cards = [
  {
    title: 'Customers',
    value: 185,
    unit: '',
    graph: '/dummy/line.png',
    stats: {
      variance: 4,
      up: '182 active',
      down: '3 offline',
    },
  },
  {
    title: 'Systems',
    value: 4490,
    unit: '',
    graph: '/dummy/pie.png',
    stats: {
      variance: 24,
      in: '3,817 deployed',
      out: '673 active',
    },
  },
  {
    title: 'Installed Nameplate Energy',
    value: 352,
    unit: 'MWh',
    graph: '/dummy/bars.png',
    stats: {
      variance: -12,
      up: '182 active',
      down: '3 offline',
    },
  },
  {
    title: 'Total Stored Energy',
    value: 19.28,
    unit: 'MWh',
    graph: '/dummy/radial.png',
    stats: {
      variance: 4,
      up: '182 active',
      down: '3 offline',
    },
  },
]

// Data associated with each timestamp
const extraData = ref<Record<number, string>>({})

// Chart data and options
const series = ref<{ name: string; data: [number, number][] }[]>([
  {
    name: 'Series 1',
    data: [],
  },
  {
    name: 'Series 2',
    data: [],
  },
  {
    name: 'Series 3',
    data: [],
  },
])

const chartOptions = ref({
  chart: {
    type: 'line',
    animations: {
      enabled: true,
      easing: 'linear',
      dynamicAnimation: {
        speed: 1000, // Update every 1 second
      },
    },
    toolbar: {
      show: false,
    },
  },
  xaxis: {
    type: 'datetime',
    range: 25000, // Display last 25 seconds
    tickAmount: 5, // Show 5 ticks, corresponding to every 5 seconds
    labels: {
      datetimeFormatter: {
        second: 'HH:mm:ss', // Display hours, minutes, and seconds for second-level granularity
      },
    },
  },
  yaxis: {
    decimalsInFloat: 2,
  },
  stroke: {
    curve: 'smooth',
  },
  colors: [greenery, forest, pear],
  tooltip: {
    shared: true, // Show all values at a given time
    custom: function ({
      series,
      seriesIndex,
      dataPointIndex,
      w,
    }: {
      series: number[][]
      seriesIndex: number
      dataPointIndex: number
      w: { globals: { seriesX: number[][]; seriesNames: string[] } }
    }) {
      const timestamp = w.globals.seriesX[seriesIndex][dataPointIndex]
      const associatedData = extraData.value[timestamp] || 'No additional info'

      const seriesTooltip = series
        .map((s, idx) => `<div>${w.globals.seriesNames[idx]}: ${s[dataPointIndex]}</div>`)
        .join('')

      return `
        <div style="padding: 8px; border-radius: 4px; background: #fff; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);">
          <div style="font-weight: bold; margin-bottom: 8px;">Time: ${new Date(timestamp).toLocaleTimeString()}</div>
          ${seriesTooltip}
          <div style="margin-top: 8px; font-style: italic;">Extra Data: ${associatedData}</div>
        </div>
      `
    },
  },
  legend: { show: false },
})

// Function to generate random data points for each line
function addDataPoint() {
  const now = new Date().getTime()

  // Push new data for each line
  series.value.forEach((line) => {
    const newValue = Math.random() * 100 // Generate random data
    line.data.push([now, newValue])

    // Limit data to keep memory usage low
    if (line.data.length > 20) {
      line.data.shift() // Remove old data
    }
  })

  // Add associated data
  extraData.value[now] = `Extra info for ${new Date(now).toLocaleTimeString()}`
}

onMounted(() => {
  setInterval(addDataPoint, 2000)
  addDataPoint()
})

const parameters = ['temperature', 'voltage', 'SoC', 'charging', 'discharging'] as const
const parameter = ref<(typeof parameters)[number]>('temperature')

const reference = [
  { color: greenery, label: 'min' },
  { color: pear, label: 'max' },
  { color: forest, label: 'average' },
]

const records = [
  {
    systemName: 'System A',
    customerName: 'Customer 1',
    temperature: '25°C',
    status: 'Active',
    voltage: '220V',
    soc: '80%',
  },
  {
    systemName: 'System B',
    customerName: 'Customer 2',
    temperature: '30°C',
    status: 'Inactive',
    voltage: '230V',
    soc: '75%',
  },
  {
    systemName: 'System C',
    customerName: 'Customer 3',
    temperature: '28°C',
    status: 'Active',
    voltage: '240V',
    soc: '90%',
  },
  {
    systemName: 'System D',
    customerName: 'Customer 4',
    temperature: '22°C',
    status: 'Active',
    voltage: '210V',
    soc: '85%',
  },
  {
    systemName: 'System E',
    customerName: 'Customer 5',
    temperature: '27°C',
    status: 'Inactive',
    voltage: '225V',
    soc: '70%',
  },
  {
    systemName: 'System A',
    customerName: 'Customer 1',
    temperature: '25°C',
    status: 'Active',
    voltage: '220V',
    soc: '80%',
  },
  {
    systemName: 'System B',
    customerName: 'Customer 2',
    temperature: '30°C',
    status: 'Inactive',
    voltage: '230V',
    soc: '75%',
  },
  {
    systemName: 'System C',
    customerName: 'Customer 3',
    temperature: '28°C',
    status: 'Active',
    voltage: '240V',
    soc: '90%',
  },
  {
    systemName: 'System D',
    customerName: 'Customer 4',
    temperature: '22°C',
    status: 'Active',
    voltage: '210V',
    soc: '85%',
  },
  {
    systemName: 'System E',
    customerName: 'Customer 5',
    temperature: '27°C',
    status: 'Inactive',
    voltage: '225V',
    soc: '70%',
  },
  {
    systemName: 'System A',
    customerName: 'Customer 1',
    temperature: '25°C',
    status: 'Active',
    voltage: '220V',
    soc: '80%',
  },
  {
    systemName: 'System B',
    customerName: 'Customer 2',
    temperature: '30°C',
    status: 'Inactive',
    voltage: '230V',
    soc: '75%',
  },
  {
    systemName: 'System C',
    customerName: 'Customer 3',
    temperature: '28°C',
    status: 'Active',
    voltage: '240V',
    soc: '90%',
  },
  {
    systemName: 'System D',
    customerName: 'Customer 4',
    temperature: '22°C',
    status: 'Active',
    voltage: '210V',
    soc: '85%',
  },
  {
    systemName: 'System E',
    customerName: 'Customer 5',
    temperature: '27°C',
    status: 'Inactive',
    voltage: '225V',
    soc: '70%',
  },
]

const filteredRecords = ref([...records])

const handleFilter = (search: FilterItem) => {
  filteredRecords.value = search.value
    ? (searchByValue(
        records,
        search.value,
        search.field ? [search.field] : undefined,
      ) as typeof records)
    : records
}

const resetFilter = () => {
  filteredRecords.value = [...records]
}
</script>
<template>
  <div class="max-h-full w-full flex gap-7">
    <div class="w-[330px] flex flex-col gap-7">
      <ValueCard v-for="(card, ndx) in cards" :key="ndx" :card="card" period="week" />
    </div>
    <div class="max-h-full flex flex-grow flex-col">
      <div class="bordered flex-none p-4">
        <div class="flex gap-5">
          <Button
            v-for="p in parameters"
            :key="p"
            @click="parameter = p"
            :variant="parameter === p ? undefined : 'outline'"
            class="capitalize"
          >
            {{ p }}
          </Button>
        </div>
        <ul class="mt-5 flex gap-5">
          <li v-for="ref in reference" :key="ref.label" class="inline-flex items-center gap-2">
            <span class="h-5 w-5 rounded-full" :style="{ backgroundColor: ref.color }" />
            <span class="text-xs">{{ ref.label }}</span>
          </li>
        </ul>
        <div id="chart" class="pt-5">
          <apexchart type="line" :options="chartOptions" :series="series" height="284" />
        </div>
      </div>
      <div class="bordered mt-7 flex-grow overflow-hidden">
        <div class="h-full overflow-auto">
          <div class="px-2 py-4">
            <DataTableFilter @filter="handleFilter" @reset="resetFilter" />
          </div>
          <div class="px-2">
            <DataTable :data="filteredRecords" itemKey="systemName">
              <!-- <template #default="{ rowData }">
            <td>{{ rowData.systemName }}</td>
            <td>{{ rowData.customerName }}</td>
            <td>{{ rowData.temperature }}</td>
            <td>{{ rowData.status }}</td>
            <td>{{ rowData.voltage }}</td>
            <td>{{ rowData.soc }}</td>
          </template> -->
            </DataTable>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
