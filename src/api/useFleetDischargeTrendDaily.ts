import { useQuery } from '@tanstack/vue-query'
import { useDateRange } from '@/features/date-range/useDateRange'
import api from './api'

export type FleetDischargeTrendDaily = {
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

type ApiResponse = FleetDischargeTrendDaily[]

const fetchFleetDischargeTrendDaily = async (params: {
  in_start_date: string
  in_end_date: string
}): Promise<ApiResponse> => {
  const response = await api.get<ApiResponse>('/rpc/get_fleet_discharge_trend_daily', { params })
  return response.data
}

export const useFleetDischargeTrendDaily = () => {
  const dateRange = useDateRange()

  const { data, isLoading, error } = useQuery<
    FleetDischargeTrendDaily[],
    unknown,
    FleetDischargeTrendDaily[]
  >({
    queryKey: ['get_fleet_discharge_trend_daily', dateRange.dateRange],
    queryFn: () =>
      fetchFleetDischargeTrendDaily({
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
