<script setup lang="ts">
import { ref } from 'vue'
import SnapRangeTest from './SnapRangeTest.vue'
import ChartPerformanceTest from './ChartPerformanceTest.vue'

const activeTab = ref<'tab1' | 'tab2'>('tab1')
</script>

<template>
  <div class="flex h-full w-full flex-col">
    <!-- Tab Navigation -->
    <nav class="flex gap-2 border-b border-gray-200 dark:border-gray-800 px-4">
      <button
        @click="activeTab = 'tab1'"
        :class="[
          'px-4 py-3 text-sm font-medium transition-colors border-b-2 -mb-px',
          activeTab === 'tab1'
            ? 'border-clover text-clover dark:border-eos-greenery dark:text-eos-greenery'
            : 'border-transparent text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100',
        ]"
      >
        Chart Performance Test
      </button>
      <button
        @click="activeTab = 'tab2'"
        :class="[
          'px-4 py-3 text-sm font-medium transition-colors border-b-2 -mb-px',
          activeTab === 'tab2'
            ? 'border-clover text-clover dark:border-eos-greenery dark:text-eos-greenery'
            : 'border-transparent text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100',
        ]"
      >
        Snap Range Test
      </button>
    </nav>

    <!-- Tab Content -->
    <div class="flex-1 overflow-hidden">
      <div v-if="activeTab === 'tab1'" class="h-full w-full">
        <ChartPerformanceTest />
      </div>
      <div v-if="activeTab === 'tab2'" class="h-full w-full overflow-auto">
        <SnapRangeTest />
      </div>
    </div>
  </div>
</template>
