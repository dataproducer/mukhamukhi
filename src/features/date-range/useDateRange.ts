import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

export const useDateRange = () => {
  const route = useRoute()
  const router = useRouter()

  const intervals = {
    Yesterday: 1,
    'Last 7 days': 7,
    'Last 30 days': 30,
  }

  const reverseIntervals = Object.fromEntries(
    Object.entries(intervals).map(([key, value]) => [value, key]),
  )

  // Derive the interval from query params
  const interval = computed(() => {
    const queryValue = parseInt(route.query.interval as string, 10)
    return reverseIntervals[queryValue] || 'Last 30 days'
  })

  // Set interval by updating the query parameter
  const setInterval = (value: keyof typeof intervals) => {
    router.push({
      query: {
        ...route.query,
        interval: intervals[value].toString(),
      },
    })
  }
  const dateRange = computed(() => {
    const today = new Date()
    const endDate = today.toLocaleDateString('en-US') // Format: mm/dd/yyyy
    const intervalDays = (intervals[interval.value as keyof typeof intervals] || 1) + 1
    const start = new Date(today)
    start.setDate(today.getDate() - (intervalDays - 1)) // Subtract interval days
    const startDate = start.toLocaleDateString('en-US') // Format: mm/dd/yyyy
    return { startDate, endDate }
    // return { startDate: '01/01/2025', endDate: '02/01/2025' }
  })

  return {
    interval,
    intervals,
    setInterval,
    intervalValue: computed(() => intervals[interval.value as keyof typeof intervals]),
    dateRange,
  }
}
