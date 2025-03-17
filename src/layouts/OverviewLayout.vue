<script setup lang="ts">
import { ref, computed } from 'vue'
import { DateRange, useDateRange } from '@/features/date-range'
import { useRoute, useRouter } from 'vue-router'
import { formatBucketDateTime } from '@/utils/date'
// import { pluralize } from '@/utils/text'

const route = useRoute()
const router = useRouter()

const mapRef = ref<InstanceType<typeof OverviewChartMap> | null>(null)

const system_id = computed(() => Number(route.query.system_id) || 0)

import {
  useFleetSummary,
  useFleetList,
  useSystemSummary,
  useFleetTrends,
  useSystemTrends,
} from '@/api'

import { GroupCard, NameplateEnergyCard, AverageDurationCard, SocCard } from '@/features/cards'

import type OverviewChartMap from '@/components/charts/MapboxChart/OverviewChartMap.vue'

const coords = [
  [71.2018994423284, 23.9004163750384],
  [-118.205175349363, 34.0486106696464],
  [-89.2639088226518, 44.6730207221164],
  [23.8460429478971, 40.3101673959685],
  [-80.6620703455913, 33.9198770361827],
  [-122.098559320896, 37.687242527971],
  [-116.967131419224, 32.8111592115283],
  [-78.8544475808233, 46.2840417987208],
  [-115.558404721595, 33.1189311773308],
  [-117.121737848442, 32.8843513874296],
  [-78.7092262397954, 35.2420196749128],
  [-74.9380113018927, 40.0054021014694],
  [-95.9684875641538, 29.6031924837466],
]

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

const { data: fleetList } = useFleetList()
const selectedSystem = computed(() => {
  return fleetList.value?.find((system) => system.system_id === system_id.value)
})

const { trends: fleetTrends } = useFleetTrends()
const { trends: systemTrends } = useSystemTrends(system_id)

const trends = computed(() => ({
  // discharge_duration: system_id.value
  //   ? systemTrends.discharge_duration?.value?.series.find((data) => data.name === 'avg')?.data
  //   : fleetTrends.discharge_duration?.value?.series.find((data) => data.name === 'total')?.data,
  discharge_duration: system_id.value
    ? systemTrends.energy_discharged?.value?.series.find((data) => data.name === 'total')?.data
    : fleetTrends.energy_discharged?.value?.series.find((data) => data.name === 'total')?.data,
  energy_discharged: system_id.value
    ? systemTrends.energy_discharged?.value?.series.find((data) => data.name === 'total')?.data
    : fleetTrends.energy_discharged?.value?.series.find((data) => data.name === 'total')?.data,
}))

const chargeTrend = computed(() => trends.value.discharge_duration || [])
const dischargeTrend = computed(() => trends.value.energy_discharged || [])

const systemsList = computed(() => {
  const validStatuses = ['green', 'red', 'yellow', 'blue'] as const
  return (
    fleetList.value?.map((system, ndx) => {
      return {
        id: system.system_id,
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: coords[ndx] as [number, number],
        },
        properties: {
          id: system.system_id,
          title: system.system_name,
          year: 2022,
          capacity: 3.5,
          cycles: 243,
          total_energy: 61.6,
          status: validStatuses[ndx % 4],
        },
      }
    }) || []
  ).filter((e) => e.geometry.coordinates && e.properties.id)
})
const mapInfo = computed(() => {
  return {
    type: 'FeatureCollection',
    features: systemsList.value,
  }
})

const isFull = ref(false)

const search = ref('')
const searchResults = computed(() => {
  return search.value
    ? fleetList.value?.filter((item) =>
        item.system_name.toLowerCase().includes(search.value.toLowerCase()),
      )
    : []
})

const isMoreDetails = ref(false)
const handleMoreDetails = () => {
  isMoreDetails.value = !isMoreDetails.value
}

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
          data: chargeTrend.value.map((val) => val.y * -1),
        }
      : { name: 'Discharging', data: [] },
    chartCharging.value
      ? {
          name: 'Charging',
          data: dischargeTrend.value.map((val) => val.y),
        }
      : { name: 'Charging', data: [] },
  ]
})

const { interval } = useDateRange()

const categories = computed(() => {
  return chargeTrend.value.map(
    (val) =>
      formatBucketDateTime(val.x as string)[interval.value === 'Yesterday' ? 'time' : 'date'],
  )
})

const handleMapClick = (id: number | null) => {
  const newQuery = { ...route.query }

  if (!id) {
    delete newQuery['system_id'] // Remove parameter if no value is provided
  } else {
    isFull.value = false
    newQuery['system_id'] = String(id)
  }

  router.replace({ query: newQuery })
}

const selectSystem = (id: number) => {
  router.push({ query: { system_id: String(id) } })
  const system = systemsList.value.find((system) => system.properties.id === id)
  if (system) {
    mapRef.value?.centerMap(system.geometry.coordinates[0], system.geometry.coordinates[1], 4)
    isFull.value = false
  }
  search.value = ''
}
</script>

<template>
  <div class="relative max-h-full flex flex-grow flex-col">
    <!-- map background -->
    <div class="absolute inset-0 z-0">
      <OverviewChartMap ref="mapRef" :map-info="mapInfo" @click="handleMapClick" />
    </div>

    <!-- NavBar and search -->
    <NavBar class="relative z-1 transition">
      <DateRange />

      <div class="absolute left-50% -translate-x-1/2">
        <Input
          name="search"
          label="Search"
          v-model="search"
          placeholder="Search"
          class="h-auto w-[380px] bg-transparent px-2 py-2 pl-12"
          autocomplete="off"
        />
        <div class="absolute left-4 top-[50%] translate-y-[-50%] transform">
          <Icon name="search" class="text-foreground h-4" />
        </div>

        <ul
          v-if="searchResults?.length"
          class="blur-overlay absolute left-0 top-full z-10 mt-2 w-full border rounded-md bg-white p-1 shadow-lg"
        >
          <li
            v-for="item in searchResults"
            :key="item.system_id"
            @click="selectSystem(item.system_id)"
            class="text-foreground hover:text-background hover:bg-foreground cursor-pointer px-2 py-1"
          >
            {{ item.system_name }}
          </li>
        </ul>
      </div>

      <div class="flex gap-x-2">
        <button class="aspect-square w-6 text-white">
          <AdjustmentsHorizontalIcon />
        </button>
        <ToggleFullScreen v-model:isFull="isFull" class="h-6 w-6 text-white" />
      </div>
    </NavBar>

    <!-- Cards -->
    <!-- <CardTrack
      class="relative z-1 ml-10 mt-4 transition-all"
      direction="vertical"
      :class="[isFull && 'translate-x-[-300px]']"
    > -->
    <div
      class="z-1 grid grid-cols-2 ml-10 mt-4 w-[420px] gap-4 transition-all"
      :class="[isFull && 'translate-x-[-460px]']"
    >
      <GroupCard
        :child_group_name="summary?.child_name"
        :child_count="summary?.child_value"
        :stat_text="summary?.child_stat"
        :isLoading="isSummaryLoading"
      />

      <NameplateEnergyCard
        :sum="summary?.nameplate_energy"
        :total="summary?.total_stored_energy"
        :isLoading="isSummaryLoading"
        class="h-[146px]"
      />

      <SocCard
        :average="summary?.avg_soc"
        :min="summary?.min_soc"
        :max="summary?.max_soc"
        :isLoading="isSummaryLoading"
      />

      <SocCard
        title="SoH"
        unit="%"
        :average="summary?.avg_soc"
        :min="summary?.min_soc"
        :max="summary?.max_soc"
        color="text-pear"
        :isLoading="isSummaryLoading"
      />

      <AverageDurationCard
        :averageDuration="summary?.average_discharge_duration"
        :lessThan4="summary?.discharge_percentage_less_4"
        :between4And6="summary?.discharge_percentage_between_4_6"
        :between6And10="summary?.discharge_percentage_between_6_10"
        :greaterThan10="summary?.discharge_percentage_greater_10"
        :isLoading="isSummaryLoading"
        chart-width="200px"
        class="col-span-2"
      />

      <div
        class="bordered blur-overlay z-1 col-span-2 h-[296px] max-h-[296px] flex flex-col overflow-hidden px-6 py-4 transition-all"
      >
        <div class="text-foreground flex flex-none items-center justify-between">
          <h3 class="text-xl">Global Energy</h3>
          <RouterLink to="/" class="text-xs">View Report</RouterLink>
        </div>
        <div class="flex-grow overflow-auto">
          <div class="h-full">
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
    <div
      class="bordered blur-overlay absolute right-[-392px] top-[68px] h-[514px] w-[392px] flex-grow px-6 py-6 transition-all"
      :class="!isFull && system_id && 'translate-x-[-432px]'"
    >
      <div class="flex flex-none items-center justify-start gap-2">
        <h3 class="text-xl">{{ selectedSystem?.system_name }}</h3>
        <UiTooltip tooltip-text="SomeInfo">
          <div class="h-3 w-3 inline-flex items-center text-black">
            <InfoIcon class="fill-titanium" />
          </div>
        </UiTooltip>
        <RouterLink
          :to="`/analysis/customer/${selectedSystem?.customer_id}/system/${selectedSystem?.system_id}`"
          class="ml-auto text-xs"
          >View Report</RouterLink
        >
      </div>

      <div class="bg-gray-100 p-3 dark:bg-gray-700">
        <div class="flex gap-3">
          <div
            class="text-foreground flex flex-1 flex-col items-center rounded-sm bg-gray-300 p-3 dark:bg-gray-600 dark:text-orange-300"
          >
            <div
              class="h-8 w-8 flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-500"
            >
              5
            </div>
            <span class="text-sm">Alerts</span>
          </div>

          <div
            class="flex flex-1 flex-col items-center rounded-sm bg-gray-300 p-3 p-3 dark:bg-gray-600 dark:text-teal-300"
          >
            <div
              class="h-8 w-8 flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-500"
            >
              10
            </div>
            <span class="text-sm">Discharging</span>
          </div>

          <div
            class="flex flex-1 flex-col items-center rounded-sm bg-gray-300 p-3 p-3 dark:bg-gray-600 dark:text-indigo-300"
          >
            <div
              class="h-8 w-8 flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-500"
            >
              2
            </div>
            <span class="text-sm">Charging</span>
          </div>
        </div>
        <div class="mt-3">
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
        </div>
      </div>
      <transition name="fade" mode="out-in">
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
      </transition>
    </div>
  </div>
</template>
