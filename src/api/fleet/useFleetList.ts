import { useQuery } from '@tanstack/vue-query'
import api from '../api'
import { useDateInterval } from '@/features/date-interval/useDateInterval'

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
  const dateInterval = useDateInterval()

  const { data, isLoading, error } = useQuery<FleetList[], unknown, FleetList[]>({
    queryKey: ['get_fleet_list', dateInterval.start, dateInterval.end],
    queryFn: () =>
      fetchFleetList({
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
