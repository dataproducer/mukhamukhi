import { useQuery } from '@tanstack/vue-query'
import api from '../api'
import { useDateInterval } from '@/features/date-interval/useDateInterval'
import type { FleetCycleList } from '../types'

export type { FleetCycleList }

type ApiResponse = FleetCycleList[]

const fetchFleetCycleList = async (params: {
  in_start_date: string
  in_end_date: string
}): Promise<ApiResponse> => {
  const response = await api.get<ApiResponse>('/rpc/get_fleet_cycle_list', { params })
  return response.data
}

export const useFleetCycleList = () => {
  const dateInterval = useDateInterval()

  const { data, isLoading, error } = useQuery<FleetCycleList[], unknown, FleetCycleList[]>({
    queryKey: ['get_fleet_cycle_list', dateInterval.start, dateInterval.end],
    queryFn: () =>
      fetchFleetCycleList({
        in_start_date: dateInterval.startUTC.value.toISOString(),
        in_end_date: dateInterval.endUTC.value.toISOString(),
      }),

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

