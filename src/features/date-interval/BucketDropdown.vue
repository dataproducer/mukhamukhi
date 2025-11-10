<script setup lang="ts">
import { computed } from 'vue'

import { useDateInterval } from './useDateInterval'
import type { TimeBucket } from '@/api/types'

const interval = useDateInterval()

const bucketOptions: { label: string; value: TimeBucket }[] = [
  { label: 'Minute', value: 'minute' },
  { label: 'Hourly', value: 'hourly' },
  { label: 'Daily', value: 'daily' },
]

const currentBucket = computed({
  get: () => interval.bucket.value,
  set: (value) => {
    console.log('setting bucket', value)
    interval.setBucket(value)
  },
})

const options = computed(() =>
  bucketOptions.map((option) => ({
    ...option,
    disabled: !interval.availableBuckets.value.includes(option.value),
  })),
)
</script>

<template>
  <Select :options="options" v-model="currentBucket" />
</template>
