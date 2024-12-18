import { useQuery } from '@tanstack/vue-query'
import { useDateRange } from '@/features/date-range/useDateRange'
import { type Ref } from 'vue'
import api from './api'

export type SystemSummary = {
  average_discharge_duration: number
  average_soc: number
  block_count: number
  discharge_percentage_between_4_6: number
  discharge_percentage_between_6_10: number
  discharge_percentage_greater_10: number
  discharge_percentage_less_4: number
  event_count: number
  fault_event_count: number
  global_charge_energy: number
  global_discharge_energy: number
  global_run_time_hours: number
  inverter_count: number
  maximum_soc: number
  minimum_soc: number
  nameplate_sum: number
  string_active_count: number
  string_count: number
  string_inactive_count: number
  total_stored_energy: number
  warning_event_count: number
}

type ApiResponse = SystemSummary[]

const fetchSystemSummary = async (params: {
  in_system_id: number
  in_start_date: string
  in_end_date: string
}): Promise<ApiResponse> => {
  const response = await api.get<ApiResponse>('/rpc/get_system_summary', { params })
  return response.data
}

// Composable
export const useSystemSummary = (system_id: Ref<number>) => {
  const dateRange = useDateRange()

  const { data, isLoading, error } = useQuery<SystemSummary[], unknown, SystemSummary>({
    queryKey: ['get_system_summary', dateRange.dateRange, system_id],
    queryFn: () =>
      fetchSystemSummary({
        in_start_date: dateRange.dateRange.value.startDate,
        in_end_date: dateRange.dateRange.value.endDate,
        in_system_id: system_id.value,
      }),
    select: (data): SystemSummary => {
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
