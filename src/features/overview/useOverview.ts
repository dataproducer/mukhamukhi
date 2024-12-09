import { ref, computed, type Ref } from 'vue'
import { defineStore } from 'pinia'

export default defineStore('overview', () => {
  const intervals = {
    'Last day': 1,
    'Last 7 days': 7,
    'Last 30 days': 30,
  }

  const interval: Ref<keyof typeof intervals> = ref('Last day')

  return {
    interval,
    intervals,
    setInterval: (value: keyof typeof intervals) => (interval.value = value),
    intervalValue: computed(() => intervals[interval.value]),
  }
})
