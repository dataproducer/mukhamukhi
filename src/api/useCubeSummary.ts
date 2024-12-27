import { useQuery } from '@tanstack/vue-query'
import { useDateRange } from '@/features/date-range/useDateRange'
import { type Ref } from 'vue'
import api from './api'

export type CubeSummary = {
  average_discharge_duration: number
  average_soc: number
  event_count: number
  fault_event_count: number
  global_charge_energy: number
  global_discharge_energy: number
  global_run_time_hours: number
  maximum_soc: number
  minimum_soc: number
  string_active_count: number
  string_inactive_count: number
  string_power: number
  temp_avg: number
  temp_max: number
  temp_min: number
  warning_event_count: number
}

type ApiResponse = CubeSummary[]

const fetchCubeSummary = async (params: {
  in_cube_id: number
  in_start_date: string
  in_end_date: string
}): Promise<ApiResponse> => {
  const response = await api.get<ApiResponse>('/rpc/get_cube_summary', { params })
  return response.data
}

export const useCubeSummary = (cube_id: Ref<number>) => {
  const dateRange = useDateRange()

  const { data, isLoading, error } = useQuery<CubeSummary[], unknown, CubeSummary>({
    queryKey: ['get_cube_summary', dateRange.dateRange, cube_id],
    queryFn: () =>
      fetchCubeSummary({
        in_start_date: dateRange.dateRange.value.startDate,
        in_end_date: dateRange.dateRange.value.endDate,
        in_cube_id: cube_id.value,
      }),
    select: (data): CubeSummary => {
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
