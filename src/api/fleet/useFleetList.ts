import { useQuery } from '@tanstack/vue-query'
import { useDateRange } from '@/features/date-range/useDateRange'
import api from '../api'

export type FleetList = {
  avg_duration: number
  avg_soc: number
  charge_energy: number
  customer_id: number
  customer_name: string
  discharge_energy: number
  no_of_blocks: number
  status: 'online' | 'offline'
  system_name: string
  system_id: number
  sys_latitude: number
  sys_longitude: number
}

type ApiResponse = FleetList[]

const fetchFleetList = async (params: {
  in_start_date: string
  in_end_date: string
}): Promise<ApiResponse> => {
  const response = await api.get<ApiResponse>('/rpc/get_fleet_list', { params })
  return response.data
}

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
