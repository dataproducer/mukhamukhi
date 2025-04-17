import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { TimeBucket } from '@/api/types'

export const useDateRange = () => {
  const route = useRoute()
  const router = useRouter()

  // Mapping of interval label to numeric value (used in query param)
  const intervals = {
    'Last 6 hours': 6,
    Yesterday: 1,
    'Last 7 days': 7,
    'Last 30 days': 30,
  } as const

  type IntervalLabel = keyof typeof intervals

  // Corresponding time bucket per interval
  const buckets: Record<IntervalLabel, TimeBucket> = {
    'Last 6 hours': 'minute',
    Yesterday: 'hourly',
    'Last 7 days': 'daily',
    'Last 30 days': 'daily',
  }

  // Inverse map: numeric -> interval label
  const reverseIntervals = Object.fromEntries(
    Object.entries(intervals).map(([k, v]) => [v.toString(), k]),
  ) as Record<string, IntervalLabel>

  // Current interval from query param, fallback to 'Last 30 days'
  const interval = computed<IntervalLabel>(() => {
    const raw = route.query.interval as string
    return reverseIntervals[raw] || 'Last 30 days'
  })

  // Update query param with new interval
  const setInterval = (value: IntervalLabel) => {
    router.push({
      query: {
        ...route.query,
        interval: intervals[value].toString(),
      },
    })
  }

  // Calculate start and end date as local ISO strings
  const dateRange = computed(() => {
    const now = new Date()
    const isHourBased = interval.value === 'Last 6 hours'
    const hours = intervals[interval.value] * (isHourBased ? 1 : 24)
    const start = new Date(now.getTime() - hours * 60 * 60 * 1000)

    return {
      startDate: start.toISOString(), // Consistent ISO for backend
      endDate: now.toISOString(),
    }
  })

  return {
    interval, // Current interval label
    intervals, // All available interval labels and values
    setInterval, // Function to update interval
    intervalValue: computed(() => intervals[interval.value]), // Numeric value
    timeBucket: computed(() => buckets[interval.value]), // TimeBucket for querying
    dateRange, // Start and end dates (ISO)
  }
}
