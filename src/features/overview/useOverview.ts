import { useQuery } from '@tanstack/vue-query'
import { api } from '@/api'
import { useDateInterval } from '@/features/date-interval/useDateInterval'

const fetchOverview = async (params: { in_start_date: string; in_end_date: string }) => {
  const response = await api.get('/rpc/get_fleet_summary', { params })
  return response.data
}

export const useOverview = () => {
  const dateInterval = useDateInterval()

  const { data, isLoading, error } = useQuery({
    queryKey: ['overget_fleet_summaryview', dateInterval.start, dateInterval.end],
    queryFn: () =>
      fetchOverview({
        in_start_date: dateInterval.startUTC.value.toISOString(),
        in_end_date: dateInterval.endUTC.value.toISOString(),
      }),
    select: (data) => {
      return data[0]
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnMount: false, // Don't re-fetch on mount
    refetchOnWindowFocus: false, // Don't re-fetch on focus
  })

  return {
    data,
    isLoading,
    error,
  }
}
