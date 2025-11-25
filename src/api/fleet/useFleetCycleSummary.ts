import { useQuery } from '@tanstack/vue-query'
import { useDateInterval } from '@/features/date-interval/useDateInterval'
import api from '../api'
import type { FleetCycleSummary } from '../types'

export type { FleetCycleSummary }

type ApiResponse = FleetCycleSummary[]

const fetchFleetCycleSummary = async (params: {
  in_start_date: string
  in_end_date: string
}): Promise<ApiResponse> => {
  const response = await api.get<ApiResponse>('/rpc/get_fleet_cycle_summary', { params })
  return response.data
}

export const useFleetCycleSummary = () => {
  const dateInterval = useDateInterval()

  const { data, isLoading, error } = useQuery<FleetCycleSummary[], unknown, FleetCycleSummary>({
    queryKey: ['get_fleet_cycle_summary', dateInterval.start, dateInterval.end],
    queryFn: () =>
      fetchFleetCycleSummary({
        in_start_date: dateInterval.startUTC.value.toISOString(),
        in_end_date: dateInterval.endUTC.value.toISOString(),
      }),
    select: (data): FleetCycleSummary => {
      return data[0]
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  })

  return {
    data,
    isLoading,
    error,
  }
}

