import { useQuery } from '@tanstack/vue-query'
import { useDateRange } from '@/features/date-range/useDateRange'
import { type Ref } from 'vue'
import api from './api'

export type PbuSummary = {
  average_discharge_duration: number
  average_soc: number
  average_temp: number
  block_power: number
  discharge_percentage_between_4_6: number
  discharge_percentage_between_6_10: number
  discharge_percentage_greater_10: number
  discharge_percentage_less_4: number
  event_count: number
  fault_event_count: number
  global_charge_energy: number
  global_discharge_energy: number
  global_run_time_hours: number
  maximum_soc: number
  minimum_soc: number
  string_active_count: number
  string_inactive_count: number
  temp_avg: number
  temp_max: number
  temp_min: number
  warning_event_count: number
}

type ApiResponse = PbuSummary[]

const fetchPbuSummary = async (params: {
  in_pbu_id: number
  in_start_date: string
  in_end_date: string
}): Promise<ApiResponse> => {
  const response = await api.get<ApiResponse>('/rpc/get_pbu_summary', { params })
  return response.data
}

export const usePbuSummary = (pbu_id: Ref<number>) => {
  const dateRange = useDateRange()

  const { data, isLoading, error } = useQuery<PbuSummary[], unknown, PbuSummary>({
    queryKey: ['get_pbu_summary', dateRange.dateRange, pbu_id],
    queryFn: () =>
      fetchPbuSummary({
        in_start_date: dateRange.dateRange.value.startDate,
        in_end_date: dateRange.dateRange.value.endDate,
        in_pbu_id: pbu_id.value,
      }),
    select: (data): PbuSummary => {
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
