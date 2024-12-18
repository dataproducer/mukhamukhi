import { useQuery } from '@tanstack/vue-query'
import { useDateRange } from '@/features/date-range/useDateRange'
import api from './api'

export type FleetSummary = {
  average_discharge_duration: number
  average_soc: number
  block_charge_count: number
  block_count: number
  block_discharge_count: number
  block_idle_count: number
  customer_count: number
  discharge_percentage_between_4_6: number
  discharge_percentage_between_6_10: number
  discharge_percentage_greater_10: number
  discharge_percentage_less_4: number
  global_charge_energy: number
  global_discharge_energy: number
  global_run_time_hours: number
  maximum_soc: number
  minimum_soc: number
  nameplate_sum: number
  system_count: number
  total_stored_energy: number
}

type ApiResponse = FleetSummary[]

const fetchFleetSummary = async (params: {
  in_start_date: string
  in_end_date: string
}): Promise<ApiResponse> => {
  const response = await api.get<ApiResponse>('/rpc/get_fleet_summary', { params })
  return response.data
}

// Composable
export const useFleetSummary = () => {
  const dateRange = useDateRange()

  const { data, isLoading, error } = useQuery<FleetSummary[], unknown, FleetSummary>({
    queryKey: ['get_fleet_summary', dateRange.dateRange],
    queryFn: () =>
      fetchFleetSummary({
        in_start_date: dateRange.dateRange.value.startDate,
        in_end_date: dateRange.dateRange.value.endDate,
      }),
    select: (data): FleetSummary => {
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
