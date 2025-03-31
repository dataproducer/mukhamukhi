<script setup lang="ts">
import { ref, computed } from 'vue'
import { useTrendStore, trendLabels } from './useTrendStore'

const showGroups = ref(false)
const showMetrics = ref(false)
const colors = {
  avg: 'bg-eos-greenery',
  min: 'bg-eos-forest',
  max: 'bg-pear',
  total: 'bg-pear',
  count: 'bg-pear',
  voltage: 'bg-pear',
}

// const {
//   groups: allGroups,
//   metrics: allMetrics,
//   trends,
//   selectedGroups,
//   selectedMetrics,
//   selectedTrend,
//   setCurrentTrend,
// } = useTrendStore()
const trendStore = useTrendStore()

const allGroupsSelected = computed(
  () => trendStore.selectedGroups.length === trendStore.groups.length,
)
const toggleAllGroups = () => {
  trendStore.selectedGroups = allGroupsSelected.value ? [] : trendStore.groups.map((g) => g.id)
}

const allMetricsSelected = computed(
  () => trendStore.selectedMetrics.length === trendStore.metrics.length,
)
const toggleAllMetrics = () => {
  trendStore.selectedMetrics = allMetricsSelected.value ? [] : trendStore.metrics.map((m) => m)
}
</script>
<template>
  <div class="inline-flex gap-4">
    <div v-on-click-outside="() => (showGroups = false)">
      <Button @click="showGroups = !showGroups">Groups</Button>

      <ul
        class="bordered absolute z-10 grid grid-cols-3 mt-2 gap-2 bg-white py-4 shadow-md"
        v-if="showGroups"
      >
        <li class="col-span-3 mb-2 border-b px-4 pb-2">
          <label>
            <Checkbox @change="toggleAllGroups" v-model="allGroupsSelected">
              <span>Toggle all</span>
            </Checkbox>
          </label>
        </li>
        <li v-for="group in trendStore.groups" :key="group.id" class="px-4 py-1 hover:bg-gray-100">
          <label>
            <Checkbox :value="group.id" v-model="trendStore.selectedGroups">
              <span>{{ group.label }}</span>
            </Checkbox>
          </label>
        </li>
      </ul>
    </div>

    <div v-on-click-outside="() => (showMetrics = false)">
      <Button @click="showMetrics = !showMetrics">Metrics</Button>

      <ul class="bordered absolute z-10 mt-2 bg-white py-4 shadow-md" v-if="showMetrics">
        <li class="mb-2 border-b px-4 pb-2">
          <label>
            <Checkbox @change="toggleAllMetrics" v-model="allMetricsSelected">
              <span>Toggle all</span>
            </Checkbox>
          </label>
        </li>
        <li v-for="metric in trendStore.metrics" :key="metric" class="px-4 py-1 hover:bg-gray-100">
          <Checkbox :value="metric" v-model="trendStore.selectedMetrics" class="w-full">
            <div class="w-full flex items-center justify-between gap-2">
              <span>{{ metric.replace('_', ' ') }}</span>
              <div class="ml-auto h-2 w-10 rounded-full" :class="[colors[metric]]"></div>
            </div>
          </Checkbox>
        </li>
      </ul>
    </div>

    <Button
      v-for="trend of trendStore.trends"
      :key="trend"
      :variant="trendStore.selectedTrend === trend ? 'secondary' : 'outline'"
      @click="trendStore.setCurrentTrend(trend)"
      >{{ trendLabels[trend] }}</Button
    >
  </div>
</template>
