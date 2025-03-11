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
}))

const { data: fleetList } = useFleetList()
const selectedSystem = computed(() => {
  return fleetList.value?.find((system) => system.system_id === system_id.value)
})

const { trends: fleetTrends, isLoading: isFleetTrendsLoading } = useFleetTrends()
const { trends: systemTrends, isLoading: isSystemTrendsLoading } = useSystemTrends(system_id)
const isTrendLoading = computed(() => isFleetTrendsLoading.value || isSystemTrendsLoading.value)
console.log(isTrendLoading.value)

const trends = computed(() => ({
  discharge_duration: system_id.value
    ? systemTrends.discharge_duration?.value?.series.find((data) => data.name === 'avg')?.data
    : fleetTrends.discharge_duration?.value?.series.find((data) => data.name === 'total')?.data,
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
    newQuery['system_id'] = String(id)
  }

  router.replace({ query: newQuery })
}

const selectSystem = (id: number) => {
  router.push({ query: { system_id: String(id) } })
  const system = systemsList.value.find((system) => system.properties.id === id)
  if (system) {
    mapRef.value?.centerMap(system.geometry.coordinates[0], system.geometry.coordinates[1], 4)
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
          class="h-auto w-[380px] border-eos-forest bg-transparent px-2 py-1 pl-12 text-white"
          autocomplete="off"
        />
        <div class="absolute left-4 top-[50%] translate-y-[-50%] transform">
          <Icon name="search" class="h-4 text-titanium" />
        </div>

        <ul
          v-if="searchResults?.length"
          class="absolute left-0 top-full z-10 mt-2 w-full border rounded-md bg-white green-overlay p-1 shadow-lg"
        >
          <li
            v-for="item in searchResults"
            :key="item.system_id"
            @click="selectSystem(item.system_id)"
            class="cursor-pointer px-2 py-1 text-titanium hover:bg-black"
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
    <CardTrack
      class="relative z-1 ml-10 mt-4 transition-all"
      direction="vertical"
      :class="[isFull && 'translate-x-[-300px]']"
    >
      <OverlayCard :isLoading="isSummaryLoading">
        <template #title>
          <OverlayCardTitle>
            {{ summary?.child_name }}
          </OverlayCardTitle>
        </template>
        <template #value>
          <OverlayCardValue :isLoading="isSummaryLoading" color="text-white" size="sm">
            <template #default> {{ summary.child_value }} </template>
          </OverlayCardValue>
        </template>
        <template #stats>
          <OverlayCardStat>
            <template #bullet><OverlayCardBullet color="bg-eos-forest" /></template>
            <template #default>342 strings</template>
          </OverlayCardStat>
        </template>
      </OverlayCard>

      <OverlayCard :isLoading="isSummaryLoading">
        <template #title>
          <OverlayCardTitle>Power</OverlayCardTitle>
        </template>

        <template #value>
          <OverlayCardValue :isLoading="isSummaryLoading" color="text-white" size="sm">
            <template #default> 4,490 </template>
          </OverlayCardValue>
        </template>
        <template #stats>
          <OverlayCardStat>
            <template #bullet><OverlayCardBullet color="bg-eos-greenery" /></template>
            <template #default>168 charging</template>
          </OverlayCardStat>
          <OverlayCardStat>
            <template #bullet><OverlayCardBullet color="bg-eos-forest" /></template>
            <template #default>365 discharging</template>
          </OverlayCardStat>
          <OverlayCardStat>
            <template #bullet><OverlayCardBullet color="bg-blue-800" /></template>
            <template #default>12 resting</template>
          </OverlayCardStat>
        </template>
      </OverlayCard>

      <OverlayCard :isLoading="isSummaryLoading">
        <template #title>
          <OverlayCardTitle>Temperature</OverlayCardTitle>
        </template>
        <template #value>
          <OverlayCardValue :isLoading="isSummaryLoading" color="text-clover" size="sm">
            <template #default> 103ºF </template>
          </OverlayCardValue>
        </template>
        <template #stats>
          <OverlayCardStat>
            <template #bullet><OverlayCardBullet color="bg-clover" /></template>
            <template #default>86°F min</template>
          </OverlayCardStat>
          <OverlayCardStat>
            <template #bullet><OverlayCardBullet color="bg-eos-forest" /></template>
            <template #default>120°F max</template>
          </OverlayCardStat>
        </template>
      </OverlayCard>

      <OverlayCard :isLoading="isSummaryLoading">
        <template #title>
          <OverlayCardTitle>SoC</OverlayCardTitle>
        </template>
        <template #value>
          <OverlayCardValue :isLoading="isSummaryLoading" color="text-destructive" size="sm">
            <template #default> 103ºF </template>
          </OverlayCardValue>
        </template>
        <template #stats>
          <OverlayCardStat>
            <template #bullet><OverlayCardBullet color="bg-clover" /></template>
            <template #default>86°F min</template>
          </OverlayCardStat>
          <OverlayCardStat>
            <template #bullet><OverlayCardBullet color="bg-eos-forest" /></template>
            <template #default>120°F max</template>
          </OverlayCardStat>
        </template>
      </OverlayCard>

      <OverlayCard :isLoading="isSummaryLoading">
        <template #title>
          <OverlayCardTitle>SoH</OverlayCardTitle>
        </template>
        <template #value>
          <OverlayCardValue :isLoading="isSummaryLoading" color="text-pear" size="sm">
            <template #default> 103ºF </template>
          </OverlayCardValue>
        </template>
        <template #stats>
          <OverlayCardStat>
            <template #bullet><OverlayCardBullet color="bg-clover" /></template>
            <template #default>86°F min</template>
          </OverlayCardStat>
          <OverlayCardStat>
            <template #bullet><OverlayCardBullet color="bg-eos-forest" /></template>
            <template #default>120°F max</template>
          </OverlayCardStat>
        </template>
      </OverlayCard>
    </CardTrack>

    <!-- right column-->
    <div
      :class="isFull && 'translate-x-[450px]'"
      class="absolute right-10 top-[66px] flex flex-col space-y-7"
    >
      <!-- charge / discharge chart -->
      <div
        class="bordered z-1 max-h-[296px] w-[392px] flex flex-col overflow-hidden green-overlay px-6 py-4 transition-all"
        :class="isFull && 'translate-x-[450px]'"
      >
        <div class="flex flex-none items-center justify-between text-titanium">
          <h3 class="text-xl">Global Energy</h3>
          <RouterLink to="/" class="text-xs">View Report</RouterLink>
        </div>
        <div class="flex-grow overflow-auto">
          <div class="h-full">
            <MirrorBarChart :series="series" :categories="categories" />
          </div>
        </div>
        <div class="mt-4 flex items-center justify-center gap-2 text-xs text-white">
          <button class="inline-flex items-center gap-1" @click="toggleChart('discharging')">
            <span
              class="aspect-square h-4 flex items-center justify-center rounded-full bg-clover text-white"
              ><ArrowIcon class="h-3 rotate-90"
            /></span>
            discharging
          </button>

          <button class="inline-flex items-center gap-1" @click="toggleChart('charging')">
            <div
              class="aspect-square h-4 inline-flex items-center justify-center rounded-full bg-pear text-white"
            >
              <ArrowIcon class="h-3 -rotate-90" />
            </div>
            <div class="leading-none">charging</div>
          </button>
        </div>
      </div>

      <!-- system card-->
      <div
        class="bordered h-[514px] w-[392px] flex-grow green-overlay px-6 py-6 text-titanium transition-all"
        :class="(isFull || !system_id) && 'translate-x-[450px]'"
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

        <div class="bg-gray-700 p-3">
          <div class="flex gap-3">
            <div
              class="flex flex-1 flex-col items-center rounded-sm bg-gray-600 p-3 text-orange-300"
            >
              <div class="h-8 w-8 flex items-center justify-center rounded-full bg-gray-500">5</div>
              <span class="text-sm">Alerts</span>
            </div>

            <div class="flex flex-1 flex-col items-center rounded-sm bg-gray-600 p-3 text-teal-300">
              <div class="h-8 w-8 flex items-center justify-center rounded-full bg-gray-500">
                10
              </div>
              <span class="text-sm">Discharging</span>
            </div>

            <div
              class="flex flex-1 flex-col items-center rounded-sm bg-gray-600 p-3 text-indigo-300"
            >
              <div class="h-8 w-8 flex items-center justify-center rounded-full bg-gray-500">2</div>
              <span class="text-sm">Resting</span>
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
                      class="inline-flex items-center gap-1 rounded-lg bg-green-900 px-3 py-1 text-green-300"
                    >
                      <span class="w-3"><ArrowIcon /></span>
                      <span>78%</span>
                    </div>
                  </div>

                  <div class="text-md items center mt-3 flex justify-between">
                    <div class="">Number of Cycles:</div>
                    <div
                      class="inline-flex items-center gap-1 rounded-lg bg-gray-600 px-3 py-1 text-gray-300"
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
    <!-- <div class="absolute left-[50%] top-20 bg-white p-3">
      {{ categories }}
    </div> -->
  </div>
</template>
