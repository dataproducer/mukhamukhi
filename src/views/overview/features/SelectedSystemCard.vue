<script setup lang="ts">
import type { FleetList } from '@/api'
import type { FleetOrSystemSummary } from '@/views/overview/OverviewLayout.vue'
import { computed } from 'vue'

import { formatTimeAgo } from '@/utils/time'
import { formatValue } from '@/utils/number'
import StatusPill from './StatusPill.vue'
import { ArrowPathIcon } from '@heroicons/vue/24/outline'

const props = defineProps<{
  selectedSystem: FleetList | undefined
  summary: FleetOrSystemSummary
  isFull?: boolean
  isLoading?: boolean
}>()

const system_id = computed(() => props.selectedSystem?.system_id)
</script>
<template>
  <div
    class="bordered blur-overlay absolute right-[-392px] top-[68px] w-[392px] grow px-6 py-6 transition-all"
    :class="!isFull && system_id && 'translate-x-[-432px]'"
  >
    <div class="flex flex-none items-center justify-start gap-2 mb-3">
      <h3 class="text-xl font-bold">{{ selectedSystem?.system_name }}</h3>
      <UiTooltip tooltip-text="Placeholder for system information">
        <div class="h-3 w-3 inline-flex items-center text-black">
          <InfoIcon class="fill-titanium" />
        </div>
      </UiTooltip>
      <RouterLink :to="`/analysis/system/${selectedSystem?.system_id}`" class="ml-auto text-xs"
        >View Report</RouterLink
      >
    </div>

    <div class="flex flex-col gap-1">
      <div class="flex items-center justify-between">
        <p class="text-sm">System Status</p>
        <transition name="fade" mode="out-in">
          <span class="skeleton h-6 w-20 rounded-full" v-if="isLoading">&nbsp;</span>
          <StatusPill v-else :status="summary?.system_status" />
        </transition>
      </div>
      <div class="flex items-center justify-between">
        <p class="text-sm">Connection Status</p>
        <transition name="fade" mode="out-in">
          <span class="skeleton h-6 w-20 rounded-full" v-if="isLoading">&nbsp;</span>
          <StatusPill v-else :status="summary?.connection_status" />
        </transition>
      </div>
    </div>

    <div class="mt-3" v-if="isLoading || summary?.average_discharge_duration">
      <p class="text-sm font-bold">Discharge Duration</p>
      <div class="mt-2">
        <transition name="fade" mode="out-in">
          <div v-if="isLoading" class="space-y-3">
            <div class="flex items-end gap-2">
              <span class="skeleton h-10 w-24 rounded">&nbsp;</span>
              <span class="skeleton h-6 w-16 rounded">&nbsp;</span>
            </div>
            <div class="flex items-center justify-between">
              <div class="space-y-2">
                <div class="flex items-center gap-2">
                  <span class="skeleton h-4 w-4 rounded-full">&nbsp;</span>
                  <span class="skeleton h-4 w-32 rounded">&nbsp;</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="skeleton h-4 w-4 rounded-full">&nbsp;</span>
                  <span class="skeleton h-4 w-32 rounded">&nbsp;</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="skeleton h-4 w-4 rounded-full">&nbsp;</span>
                  <span class="skeleton h-4 w-32 rounded">&nbsp;</span>
                </div>
                <div class="flex items-center gap-2">
                  <span class="skeleton h-4 w-4 rounded-full">&nbsp;</span>
                  <span class="skeleton h-4 w-32 rounded">&nbsp;</span>
                </div>
              </div>
              <div class="skeleton h-28 w-[50%] rounded-full">&nbsp;</div>
            </div>
          </div>
          <div v-else>
            <p class="text-4xl text-black dark:text-white font-bold">
              {{ formatValue(summary?.average_discharge_duration!, 2) }}
              <span class="text-xl text-dimmed">Hours</span>
            </p>

            <div class="flex items-center justify-between">
              <div class="space-y-2">
                <div class="flex items-center gap-2">
                  <span
                    class="border-box aspect-square flex items-center justify-center rounded-full p-0.5 bg-pear h-4"
                  ></span>
                  <span class="text-xs">{{ summary?.discharge_percentage_less_4 }}% 0-4 hours</span>
                </div>
                <div class="flex items-center gap-2">
                  <span
                    class="border-box aspect-square flex items-center justify-center rounded-full p-0.5 bg-eos-greenery h-4"
                  ></span>
                  <span class="text-xs"
                    >{{ summary?.discharge_percentage_between_4_6 }}% 4-6 hours</span
                  >
                </div>
                <div class="flex items-center gap-2">
                  <span
                    class="border-box aspect-square flex items-center justify-center rounded-full p-0.5 bg-clover h-4"
                  ></span>
                  <span class="text-xs"
                    >{{ summary?.discharge_percentage_between_6_10 }}% 6-10 hours</span
                  >
                </div>
                <div class="flex items-center gap-2">
                  <span
                    class="border-box aspect-square flex items-center justify-center rounded-full p-0.5 bg-eos-forest h-4"
                  ></span>
                  <span class="text-xs"
                    >{{ summary?.discharge_percentage_greater_10 }}% 10+ hours</span
                  >
                </div>
              </div>
              <DonutChart
                :series="[
                  summary?.discharge_percentage_less_4 || 0,
                  summary?.discharge_percentage_between_4_6 || 0,
                  summary?.discharge_percentage_between_6_10 || 0,
                  summary?.discharge_percentage_greater_10 || 0,
                ]"
                :labels="['0-4 hours', '4-6 hours', '6-10 hours', '10+ hours']"
                :width="'50%'"
              />
            </div>
          </div>
        </transition>
      </div>
    </div>

    <div class="bg-gray-100 p-3 mt-3 dark:bg-gray-700">
      <p class="text-sm font-bold mb-2">String Status</p>
      <div class="flex gap-3">
        <div
          class="flex flex-1 flex-col items-center rounded-sm bg-gray-300 p-3 dark:bg-gray-600 dark:text-teal-300"
        >
          <transition name="fade" mode="out-in">
            <div class="h-8 w-8 skeleton rounded-full" v-if="isLoading">&nbsp;</div>
            <div
              class="h-8 w-8 flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-500"
              v-else
            >
              {{ summary?.count_string_discharging }}
            </div>
          </transition>
          <span class="text-sm">Discharging</span>
        </div>

        <div
          class="flex flex-1 flex-col items-center rounded-sm bg-gray-300 p-3 dark:bg-gray-600 dark:text-indigo-300"
        >
          <transition name="fade" mode="out-in">
            <div class="h-8 w-8 skeleton rounded-full" v-if="isLoading">&nbsp;</div>
            <div
              class="h-8 w-8 flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-500"
              v-else
            >
              {{ summary?.count_string_charging }}
            </div>
          </transition>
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
    <div class="inline-flex items-center mt-3" v-if="isLoading || summary.last_data_entry">
      <transition name="fade" mode="out-in">
        <span v-if="isLoading" class="skeleton h-6 w-40 rounded-full">&nbsp;</span>

        <div
          class="border inline-flex items-center gap-2 border-border px-3 py-1 rounded-full text-xs"
          :title="`${new Date(summary.last_data_entry).toLocaleDateString()} ${new Date(summary.last_data_entry).toLocaleTimeString()}`"
          v-else-if="summary.last_data_entry"
        >
          <ArrowPathIcon class="size-3" />
          Last updated {{ formatTimeAgo(new Date(summary.last_data_entry)) }}
        </div>
      </transition>
    </div>
  </div>
</template>
