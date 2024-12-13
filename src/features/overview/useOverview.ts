import { useQuery } from '@tanstack/vue-query'
import { useDateRange } from '@/features/date-range/useDateRange'
import { api } from '@/api'

const fetchOverview = async (params: { in_start_date: string; in_end_date: string }) => {
  const response = await api.get('/rpc/get_fleet_summary', { params })
  return response.data
}

export const useOverview = () => {
  const dateRange = useDateRange()

  const { data, isLoading, error } = useQuery({
    queryKey: ['overget_fleet_summaryview', dateRange.dateRange],
    queryFn: () =>
      fetchOverview({
        in_start_date: dateRange.dateRange.value.startDate,
        in_end_date: dateRange.dateRange.value.endDate,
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
