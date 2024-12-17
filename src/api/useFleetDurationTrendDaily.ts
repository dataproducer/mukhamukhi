import { useQuery } from '@tanstack/vue-query'
import { useDateRange } from '@/features/date-range/useDateRange'
import api from './api'

export type FleetDurationTrendDaily = {
  customer_name: string
  system_name: string
  no_of_blocks: number
  no_of_inverters: number
  charge_energy: number
  discharge_energy: number
  avg_duration: number
  avg_soc: number
  status: string
}

type ApiResponse = FleetDurationTrendDaily[]

const fetchFleetDurationTrendDaily = async (params: {
  in_start_date: string
  in_end_date: string
}): Promise<ApiResponse> => {
  const response = await api.get<ApiResponse>('/rpc/get_fleet_duration_trend_daily', { params })
  return response.data
}

export const useFleetDurationTrendDaily = () => {
  const dateRange = useDateRange()

  const { data, isLoading, error } = useQuery<
    FleetDurationTrendDaily[],
    unknown,
    FleetDurationTrendDaily[]
  >({
    queryKey: ['get_fleet_duration_trend_daily', dateRange.dateRange],
    queryFn: () =>
      fetchFleetDurationTrendDaily({
        in_start_date: dateRange.dateRange.value.startDate,
        in_end_date: dateRange.dateRange.value.endDate,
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
