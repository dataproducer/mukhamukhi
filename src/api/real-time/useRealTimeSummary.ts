import { useQuery } from '@tanstack/vue-query'
import api from '../api'

export type RealTimeSummary = {
  total_systems: number
  total_strings: number
  active_systems: number
  active_strings: number
  discharged_energy_today: number
  discharged_energy_yesterday: number
  discharged_energy_7day_avg: number
  total_stored_energy: number | null
  fleet_avg_soc: number
  cycles_today: number
}

type ApiResponse = RealTimeSummary[]

const fetchRealTimeSummary = async (): Promise<ApiResponse> => {
  const response = await api.get<ApiResponse>('/rpc/get_real_time_summary')
  return response.data
}

export const useRealTimeSummary = () => {
  const { data, isLoading, error } = useQuery<RealTimeSummary[], unknown, RealTimeSummary>({
    queryKey: ['get_real_time_summary'],
    queryFn: fetchRealTimeSummary,
    select: (data): RealTimeSummary => {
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
