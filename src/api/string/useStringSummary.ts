import { useQuery } from '@tanstack/vue-query'
import { computed, type Ref } from 'vue'
import api from '../api'
import { useDateInterval } from '@/features/date-interval/useDateInterval'
import formatApiDate from '../utils/formatApiDate'

export type StringSummary = {
  count_active_string: number
  count_inactive_string: number
  string_power: number
  avg_soc: number
  min_soc: number
  max_soc: number
  avg_discharge_energy: number
  avg_charge_energy: number
  avg_run_time_hours: number
  avg_discharge_duration: number
  count_fault_event: number
  count_warning_event: number
  count_event: number
  avg_temp: number
  min_temp: number
  max_temp: number
}

type ApiResponse = StringSummary[]

const fetchStringSummary = async (params: {
  in_string_id: number
  in_start_date: string
  in_end_date: string
}): Promise<ApiResponse> => {
  const response = await api.get<ApiResponse>('/rpc/get_string_summary', { params })
  return response.data
}

export const useStringSummary = (string_id: Ref<number | undefined>) => {
  const dateInterval = useDateInterval()

  const { data, isLoading, error } = useQuery<StringSummary[], unknown, StringSummary>({
    queryKey: ['get_string_summary', dateInterval.start, dateInterval.end, string_id],
    enabled: computed(() => !!string_id.value),
    queryFn: () =>
      fetchStringSummary({
        in_start_date: formatApiDate(dateInterval.start.value),
        in_end_date: formatApiDate(dateInterval.end.value),
        in_string_id: string_id?.value || 0,
      }),
    select: (data): StringSummary => {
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
