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

import { GroupCard, NameplateEnergyCard, AverageDurationCard, SocCard } from '@/features/cards'

import { useDateInterval } from '@/features/date-interval/useDateInterval'
import { DEFAULT_CENTER, DEFAULT_ZOOM, SELECTED_ZOOM } from '@/lib/constants'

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
}))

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
          status: (system.status === 'online' ? 'green' : 'red') as SystemStatusColor,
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
      v-if="isFleetListLoading"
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
          class="blur-overlay absolute left-0 top-full z-10 mt-2 w-full border rounded-md bg-white p-1 shadow-lg"
        >
          <li
            v-for="item in searchResults"
            :key="item.system_id"
            @click="selectSystem(item.system_id)"
            class="cursor-pointer px-2 py-1 text-foreground hover:bg-foreground hover:text-background"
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
      class="relative z-1 grid grid-cols-3 ml-10 mt-4 w-[780px] gap-4 transition-all pointer-events-none"
      :class="[isFull && 'translate-x-[-820px]']"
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

      <!---<SocCard
        title="SoH"
        unit="%"
        :average="100"
        :min="100"
        :max="100"
        :isLoading="isSummaryLoading"
      /> //-->

      <AverageDurationCard
        :averageDuration="summary?.average_discharge_duration"
        :lessThan4="summary?.discharge_percentage_less_4"
        :between4And6="summary?.discharge_percentage_between_4_6"
        :between6And10="summary?.discharge_percentage_between_6_10"
        :greaterThan10="summary?.discharge_percentage_greater_10"
        :isLoading="isSummaryLoading"
        chart-width="200px"
        class="w-sm col-span-2 pointer-events-auto"
      />

      <div
        class="bordered blur-overlay z-1 col-span-2 h-[296px] max-h-[296px] flex flex-col overflow-hidden px-6 py-4 transition-all pointer-events-auto"
      >
        <div class="flex flex-none items-center justify-between text-foreground">
          <h3 class="text-xl">Global Energy</h3>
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
    <!-- </CardTrack> -->

    <!-- right column-->

    <!-- system card-->
    <!-- h-[514px]-->
    <div
      class="bordered blur-overlay absolute right-[-392px] top-[68px] w-[392px] grow px-6 py-6 transition-all"
      :class="!isFull && system_id && 'translate-x-[-432px]'"
    >
      <div class="flex flex-none items-center justify-start gap-2">
        <h3 class="text-xl">{{ selectedSystem?.system_name }}</h3>
        <UiTooltip tooltip-text="Placeholder for system information">
          <div class="h-3 w-3 inline-flex items-center text-black">
            <InfoIcon class="fill-titanium" />
          </div>
        </UiTooltip>
        <RouterLink :to="`/analysis/system/${selectedSystem?.system_id}`" class="ml-auto text-xs"
          >View Report</RouterLink
        >
      </div>

      <div class="bg-gray-100 p-3 dark:bg-gray-700">
        <div class="flex gap-3">
          <!-- <div
            class="flex flex-1 flex-col items-center rounded-sm bg-gray-300 p-3 text-foreground dark:bg-gray-600 dark:text-orange-300"
          >
            <div
              class="h-8 w-8 flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-500"
            >
              5
            </div>
            <span class="text-sm">Alerts</span>
          </div> -->

          <div
            class="flex flex-1 flex-col items-center rounded-sm bg-gray-300 p-3 dark:bg-gray-600 dark:text-teal-300"
          >
            <div
              class="h-8 w-8 flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-500"
            >
              {{ systemSummary?.count_string_discharging }}
            </div>
            <span class="text-sm">Discharging</span>
          </div>

          <div
            class="flex flex-1 flex-col items-center rounded-sm bg-gray-300 p-3 dark:bg-gray-600 dark:text-indigo-300"
          >
            <div
              class="h-8 w-8 flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-500"
            >
              {{ systemSummary?.count_string_charging }}
            </div>
            <span class="text-sm">Charging</span>
          </div>
        </div>
        <!-- <div class="mt-3">
          <button
            class="w-[120px] flex items-center justify-between text-xs"
            @click="handleMoreDetails"
          >
            <span class="text-nowrap underline"
              >Show {{ isMoreDetails ? 'less' : 'more' }} details</span
            >
            <span class="w-3"><ChevronIcon :class="[!isMoreDetails && 'rotate-180']" /></span>
          </button>

          <div class="mt-3 border-t border-gray-600 pt-3">
            <transition name="fade" mode="out-in">
              <div v-if="isMoreDetails" class="">something</div>
              <div v-else class="">
                <div class="text-md items center flex justify-between">
                  <div class="">Round Trip Efficiency:</div>
                  <div
                    class="inline-flex items-center gap-1 rounded-lg bg-green-300 px-3 py-1 text-green-700 dark:bg-green-900 dark:text-green-300"
                  >
                    <span class="w-3"><ArrowIcon /></span>
                    <span>78%</span>
                  </div>
                </div>

                <div class="text-md items center mt-3 flex justify-between">
                  <div class="">Number of Cycles:</div>
                  <div
                    class="inline-flex items-center gap-1 rounded-lg bg-clover px-3 py-1 text-white dark:bg-gray-600 dark:text-gray-300"
                  >
                    <span>278</span>
                  </div>
                </div>
              </div>
            </transition>
          </div>
        </div> -->
      </div>
      <!-- <transition name="fade" mode="out-in">
        <div class="m-auto w-[200px]" v-if="!isMoreDetails">
          <RadialChart />
          <div class="flex items-center justify-center gap-2 text-xs">
            <div class="inline-flex items-center gap-1">
              <div class="h-2 w-2 rounded-full bg-eos-forest"></div>
              <div class="text-nowrap">MWh Deployed</div>
            </div>
            <div class="inline-flex items-center gap-1">
              <div class="h-2 w-2 rounded-full bg-pear"></div>
              <div class="text-nowrap">Energy Discharged</div>
            </div>
            <div class="inline-flex items-center gap-1">
              <div class="h-2 w-2 rounded-full bg-clover"></div>
              <div class="text-nowrap">Cycles Ran</div>
            </div>
          </div>
        </div>
      </transition> -->
    </div>
  </div>
</template>
