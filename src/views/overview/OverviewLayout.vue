<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { formatBucketDateTime } from '@/utils/date'
import OverviewChartMap, {
  type SystemStatusColor,
} from '@/components/charts/MapboxChart/OverviewChartMap.vue'
import DateInterval from '@/features/date-interval/DateInterval.vue'

const route = useRoute()
const router = useRouter()

const mapRef = ref<InstanceType<typeof OverviewChartMap> | null>(null)
const hasMountedMap = ref(false)
watch(
  () => mapRef.value,
  (mapInstance) => {
    if (mapInstance) {
      hasMountedMap.value = true
    }
  },
)

const system_id = computed(() => Number(route.query.system_id) || 0)

import {
  useFleetSummary,
  useFleetList,
  useSystemSummary,
  useFleetTrends,
  useSystemTrends,
} from '@/api'

import { GroupCard, NameplateEnergyCard, SocCard } from '@/features/cards'

import { useDateInterval } from '@/features/date-interval/useDateInterval'
import { DEFAULT_CENTER, DEFAULT_ZOOM, SELECTED_ZOOM } from '@/lib/constants'

import TemperatureCard from '@/views/overview/features/TemperatureCard.vue'
import SelectedSystemCard from '@/views/overview/features/SelectedSystemCard.vue'

const { data: fleetSummary, isLoading: isFleetSummaryLoading } = useFleetSummary()
const { data: systemSummary, isLoading: isSystemSummaryLoading } = useSystemSummary(system_id)

const isSummaryLoading = computed(() => isFleetSummaryLoading.value || isSystemSummaryLoading.value)
const summary = computed(() => ({
  child_name: system_id.value ? systemSummary.value?.child_group_name : 'Systems',
  child_value: system_id.value
    ? systemSummary.value?.count_child
    : fleetSummary.value?.count_system,
  child_stat: system_id.value ? '' : fleetSummary.value?.count_customer + ' customers',

  nameplate_energy: system_id.value
    ? systemSummary.value?.sum_nameplate
    : fleetSummary.value?.sum_nameplate,
  total_stored_energy: system_id.value
    ? systemSummary.value?.total_stored_energy
    : fleetSummary.value?.total_stored_energy,

  avg_soc: system_id.value ? systemSummary.value?.avg_soc : fleetSummary.value?.avg_soc,
  min_soc: system_id.value ? systemSummary.value?.min_soc : fleetSummary.value?.min_soc,
  max_soc: system_id.value ? systemSummary.value?.max_soc : fleetSummary.value?.max_soc,

  average_discharge_duration: system_id.value
    ? systemSummary.value?.average_discharge_duration
    : fleetSummary.value?.average_discharge_duration,
  discharge_percentage_less_4: system_id.value
    ? systemSummary.value?.discharge_percentage_less_4
    : fleetSummary.value?.discharge_percentage_less_4,
  discharge_percentage_between_4_6: system_id.value
    ? systemSummary.value?.discharge_percentage_between_4_6
    : fleetSummary.value?.discharge_percentage_between_4_6,
  discharge_percentage_between_6_10: system_id.value
    ? systemSummary.value?.discharge_percentage_between_6_10
    : fleetSummary.value?.discharge_percentage_between_6_10,
  discharge_percentage_greater_10: system_id.value
    ? systemSummary.value?.discharge_percentage_greater_10
    : fleetSummary.value?.discharge_percentage_greater_10,

  avg_temperature: system_id.value
    ? systemSummary.value?.avg_temperature
    : fleetSummary.value?.avg_temperature,
  max_temperature: system_id.value
    ? systemSummary.value?.max_temperature
    : fleetSummary.value?.max_temperature,
  max_temperature_link: system_id.value
    ? `/analysis/string/${systemSummary.value?.max_temperature_string}`
    : `/analysis/system/${fleetSummary.value?.max_temperature_system_id}`,
  min_temperature: system_id.value
    ? systemSummary.value?.min_temperature
    : fleetSummary.value?.min_temperature,
  min_temperature_link: system_id.value
    ? `/analysis/string/${systemSummary.value?.min_temperature_string}`
    : `/analysis/system/${fleetSummary.value?.min_temperature_system_id}`,

  last_data_entry: system_id.value ? systemSummary.value?.last_data_entry : null,
  system_status: system_id.value ? systemSummary.value?.system_status : null,
  connection_status: system_id.value ? systemSummary.value?.connection_status : null,
  count_string_discharging: system_id.value ? systemSummary.value?.count_string_discharging : null,
  count_string_charging: system_id.value ? systemSummary.value?.count_string_charging : null,
}))

export type FleetOrSystemSummary = typeof summary.value

const { data: fleetList, isLoading: isFleetListLoading } = useFleetList()
const selectedSystem = computed(() => {
  return fleetList.value?.find((system) => system.system_id === system_id.value)
})

const { trends: fleetTrends } = useFleetTrends('daily')
const { trends: systemTrends } = useSystemTrends(system_id, 'daily')

const trends = computed(() => ({
  energyCharged: system_id.value
    ? systemTrends.energy_charged?.value?.series.find((data) => data.name === 'total')?.data
    : fleetTrends.energy_charged?.value?.series.find((data) => data.name === 'total')?.data,
  energyDischarged: system_id.value
    ? systemTrends.energy_discharged?.value?.series.find((data) => data.name === 'total')?.data
    : fleetTrends.energy_discharged?.value?.series.find((data) => data.name === 'total')?.data,
}))

const chargeTrend = computed(() => trends.value.energyCharged || [])
const dischargeTrend = computed(() => trends.value.energyDischarged || [])

const systemStatusToColor: Record<string, SystemStatusColor> = {
  online: 'green',
  offline: 'blue',
  warning: 'yellow', // future state
  critical: 'red', // future state
  unknown: 'blue',
}

const systemsList = computed(() => {
  return (
    fleetList.value?.map((system) => {
      return {
        id: system.system_id,
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: [system.sys_longitude, system.sys_latitude] as [number, number],
        },
        properties: {
          id: system.system_id,
          title: system.system_name,
          year: 2022,
          capacity: 3.5,
          cycles: 243,
          total_energy: 61.6,
          status: systemStatusToColor[system.status] ?? systemStatusToColor['unknown'],
        },
      }
    }) || []
  ).filter((e) => e.geometry.coordinates && e.properties.id)
})

const selectedSystemListItem = computed(() =>
  systemsList.value.find((system) => system.properties.id === system_id.value),
)

const mapInfo = computed(() => {
  return {
    type: 'FeatureCollection',
    features: systemsList.value,
  }
})

const initialMapCenter = computed<[number, number]>(
  () => selectedSystemListItem.value?.geometry.coordinates ?? DEFAULT_CENTER,
)
const initialMapZoom = computed(() => (selectedSystemListItem.value ? SELECTED_ZOOM : DEFAULT_ZOOM))

// only defer the initial mount when a selected system needs map data; keep it mounted to avoid flicker on refetch
const shouldRenderMap = computed(
  () => hasMountedMap.value || !system_id.value || systemsList.value.length > 0,
)

const isFull = ref(false)

const search = ref('')
const searchResults = computed(() => {
  return search.value
    ? fleetList.value?.filter((item) =>
        item.system_name.toLowerCase().includes(search.value.toLowerCase()),
      )
    : []
})

// const isMoreDetails = ref(false)
// const handleMoreDetails = () => {
//   isMoreDetails.value = !isMoreDetails.value
// }

const toggleChart = (which: 'charging' | 'discharging') => {
  if (which === 'discharging') {
    chartDischaging.value = !chartDischaging.value
    chartCharging.value = true
  } else {
    chartCharging.value = !chartCharging.value
    chartDischaging.value = true
  }
}
const chartDischaging = ref(true)
const chartCharging = ref(true)
const series = computed(() => {
  return [
    chartDischaging.value
      ? {
          name: 'Discharging',
          data: dischargeTrend.value.map((val) => (val.y === null ? null : val.y * -1)),
        }
      : { name: 'Discharging', data: [] },
    chartCharging.value
      ? {
          name: 'Charging',
          data: chargeTrend.value.map((val) => val.y),
        }
      : { name: 'Charging', data: [] },
  ]
})

const dateInterval = useDateInterval()

const categories = computed(() => {
  return chargeTrend.value.map(
    (val) =>
      formatBucketDateTime(val.x as string)[
        dateInterval.bucket.value === 'hourly' ? 'time' : 'date'
      ],
  )
})

const handleMapClick = (id: number | null) => {
  const newQuery = { ...route.query }

  if (!id) {
    delete newQuery['system_id'] // Remove parameter if no value is provided
    // only centerMap if there was a system_id immediately before
    if (!!system_id.value) {
      mapRef.value?.centerMap(DEFAULT_CENTER[0], DEFAULT_CENTER[1], DEFAULT_ZOOM)
    }
  } else {
    isFull.value = false
    newQuery['system_id'] = String(id)
    const system = systemsList.value.find((system) => system.properties.id === id)!
    mapRef.value?.centerMap(system.geometry.coordinates[0], system.geometry.coordinates[1])
  }

  router.replace({ query: newQuery })
}

const selectSystem = (id: number) => {
  router.push({ query: { ...route.query, system_id: String(id) } })
  const system = systemsList.value.find((system) => system.properties.id === id)
  if (system) {
    mapRef.value?.centerMap(system.geometry.coordinates[0], system.geometry.coordinates[1])
    isFull.value = false
  }
  search.value = ''
}
</script>

<template>
  <div class="relative max-h-full flex grow flex-col bg-[#cad2d3]">
    <div
      v-if="isFleetListLoading && !shouldRenderMap"
      class="absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 z-10"
    >
      <div
        class="blur-overlay relative border border-border border-solid bg-white px-4 py-3 rounded-md"
      >
        Loading...
      </div>
    </div>
    <!-- map background -->
    <div class="absolute inset-0 z-0">
      <OverviewChartMap
        v-if="shouldRenderMap"
        ref="mapRef"
        :map-info="mapInfo"
        :initial-center="initialMapCenter"
        :initial-zoom="initialMapZoom"
        @click="handleMapClick"
      />
    </div>

    <!-- NavBar and search -->
    <NavBar class="relative z-10 min-w-[910px] transition">
      <div class="flex gap-4">
        <DateInterval />
        <!-- <BucketDropdown /> -->
      </div>
      <div class="absolute left-1/2 -translate-x-1/2">
        <Input
          name="search"
          label="Search"
          v-model="search"
          placeholder="Search"
          class="h-auto w-[380px] bg-transparent px-2 py-2 pl-12 dark:bg-gray-900 dark:border-gray-500 placeholder-gray-500 dark:placeholder-gray-400"
          autocomplete="off"
        />
        <div class="absolute left-4 top-[50%] translate-y-[-50%] transform">
          <Icon name="search" class="h-4 text-foreground" />
        </div>

        <ul
          v-if="searchResults?.length"
          class="absolute left-0 top-full z-10 mt-2 w-full border rounded-md bg-white p-1 shadow-lg"
        >
          <li
            v-for="item in searchResults"
            :key="item.system_id"
            @click="selectSystem(item.system_id)"
            class="cursor-pointer px-2 py-1 text-foreground hover:bg-foreground hover:text-background hover:rounded-md"
          >
            {{ item.system_name }}
          </li>
        </ul>
      </div>

      <div class="flex items-center gap-4">
        <!-- <button class="aspect-square w-6 text-white">
          <AdjustmentsHorizontalIcon />
        </button> -->

        <ToggleFullScreen
          v-model:isFull="isFull"
          class="h-6 w-6 text-clover hover:text-eos-greenery dark:text-eos-greenery dark:hover:text-clover"
        />
      </div>
    </NavBar>

    <!-- Cards -->
    <!-- <CardTrack
      class="relative z-1 ml-10 mt-4 transition-all"
      direction="vertical"
      :class="[isFull && 'translate-x-[-300px]']"
    > -->
    <div
      class="relative z-1 grid grid-cols-2 ml-10 mt-4 w-[480px] gap-4 transition-all pointer-events-none"
      :class="[isFull && 'translate-x-[-520px]']"
    >
      <GroupCard
        :child_group_name="summary?.child_name"
        :child_count="summary?.child_value"
        :stat_text="summary?.child_stat"
        :isLoading="isSummaryLoading"
        class="pointer-events-auto"
      />

      <NameplateEnergyCard
        :sum="summary?.nameplate_energy"
        :total="summary?.total_stored_energy"
        :isLoading="isSummaryLoading"
        class="h-[146px] pointer-events-auto"
      />

      <SocCard
        :average="summary?.avg_soc"
        :min="summary?.min_soc"
        :max="summary?.max_soc"
        :isLoading="isSummaryLoading"
        class="pointer-events-auto"
      />

      <TemperatureCard
        title="Temperature"
        :average="summary?.avg_temperature"
        :min="summary?.min_temperature"
        :max="summary?.max_temperature"
        :minLink="summary?.min_temperature_link"
        :maxLink="summary?.max_temperature_link"
        :isLoading="isSummaryLoading"
        class="pointer-events-auto"
      />

      <div
        class="bordered blur-overlay z-1 col-span-2 h-[296px] max-h-[296px] flex flex-col overflow-hidden px-6 py-4 transition-all pointer-events-auto"
      >
        <div class="flex flex-none items-center justify-between text-foreground">
          <h3 class="text-lg font-bold">Global Energy</h3>
          <RouterLink
            :to="selectedSystem ? `/analysis/system/${selectedSystem?.system_id}` : '/analysis'"
            class="ml-auto text-xs"
            >View Report</RouterLink
          >
        </div>
        <div class="grow overflow-y-auto w-full">
          <div class="h-full w-[95%]">
            <MirrorBarChart :series="series" :categories="categories" />
          </div>
        </div>
        <div class="white mt-4 flex items-center justify-center gap-2 text-xs">
          <button class="inline-flex items-center gap-1" @click="toggleChart('discharging')">
            <span class="aspect-square h-4 flex items-center justify-center rounded-full bg-clover">
              <ArrowIcon class="h-3 rotate-90 text-white" />
            </span>
            discharging
          </button>

          <button class="inline-flex items-center gap-1" @click="toggleChart('charging')">
            <div
              class="aspect-square h-4 inline-flex items-center justify-center rounded-full bg-pear"
            >
              <ArrowIcon class="h-3 text-white -rotate-90" />
            </div>
            <div class="leading-none">charging</div>
          </button>
        </div>
      </div>
    </div>

    <SelectedSystemCard
      :isLoading="isSystemSummaryLoading"
      :selectedSystem="selectedSystem"
      :summary="summary"
      :isFull="isFull"
    />
  </div>
</template>
