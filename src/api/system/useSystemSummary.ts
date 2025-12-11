import { useQuery } from '@tanstack/vue-query'
import { type Ref, computed } from 'vue'
import api from '../api'
import { useDateInterval } from '@/features/date-interval/useDateInterval'
import formatApiDate from '../utils/formatApiDate'

export type SystemSummary = {
  count_child: number
  child_group_name: string

  count_string: number
  count_string_active: number
  count_string_inactive: number

  sum_nameplate: number
  total_stored_energy: number

  avg_soc: number
  max_soc: number
  min_soc: number

  global_charge_energy: number
  global_discharge_energy: number

  average_discharge_duration: number
  discharge_percentage_between_4_6: number
  discharge_percentage_between_6_10: number
  discharge_percentage_greater_10: number
  discharge_percentage_less_4: number

  count_events: number
  count_fault_event: number
  count_warning_event: number

  global_run_time_hours: number

  count_string_charging: number
  count_string_discharging: number

  avg_temperature: number
  min_temperature: number
  min_temperature_string: number // the string_id of the min_temperature source value
  max_temperature: number
  max_temperature_string: number // the string_id of the max_temperature source value

  system_status: string
  connection_status: string

  last_data_entry: string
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

export const useSystemSummary = (system_id: Ref<number | undefined>) => {
  const dateInterval = useDateInterval()

  const { data, isLoading, error } = useQuery<SystemSummary[], unknown, SystemSummary>({
    queryKey: ['get_system_summary', dateInterval.start, dateInterval.end, system_id],
    queryFn: () =>
      fetchSystemSummary({
        in_start_date: formatApiDate(dateInterval.start.value),
        in_end_date: formatApiDate(dateInterval.end.value),
        in_system_id: system_id.value || 0,
      }),
    select: (data): SystemSummary => {
      return data[0]
    },
    enabled: computed(() => !!system_id.value), // Only run if system_id is truthy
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
