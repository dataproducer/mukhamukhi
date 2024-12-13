import { useQuery } from '@tanstack/vue-query'
import { useDateRange } from '@/features/date-range/useDateRange'
import api from './api'

// Define API response and payload types
export type FleetList = {
  customer_id: number
  customer_name: string
  system_name: string
  no_of_blocks: number
  charge_energy: number
  discharge_energy: number
  avg_duration: number
  avg_soc: number
  status: 'online' | 'offline'
}

type ApiResponse = FleetList[]

const fetchFleetList = async (params: {
  in_start_date: string
  in_end_date: string
}): Promise<ApiResponse> => {
  const response = await api.get<ApiResponse>('/rpc/get_fleet_list', { params })
  return response.data
}

// Composable
export const useFleetList = () => {
  const dateRange = useDateRange()

  const { data, isLoading, error } = useQuery<FleetList[], unknown, FleetList[]>({
    queryKey: ['get_fleet_list', dateRange.dateRange],
    queryFn: () =>
      fetchFleetList({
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
