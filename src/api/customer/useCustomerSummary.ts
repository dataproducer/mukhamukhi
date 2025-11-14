import { useQuery } from '@tanstack/vue-query'
import { type Ref, computed } from 'vue'
import api from '../api'
import { useDateInterval } from '@/features/date-interval/useDateInterval'
import formatApiDate from '../utils/formatApiDate'

export type CustomerSummary = {
  avg_soc: number
  min_soc: number
  max_soc: number

  count_system: number

  count_string_active: number
  count_string: number
  count_string_inactive: number

  average_discharge_duration: number
  discharge_percentage_between_4_6: number
  discharge_percentage_between_6_10: number
  discharge_percentage_greater_10: number
  discharge_percentage_less_4: number

  global_charge_energy: number
  global_discharge_energy: number

  global_run_time_hours: number
  inverter_count: number

  sum_nameplate: number
  total_stored_energy: number
}

type ApiResponse = CustomerSummary[]

const fetchCustomerSummary = async (params: {
  in_customer_id: number
  in_start_date: string
  in_end_date: string
}): Promise<ApiResponse> => {
  const response = await api.get<ApiResponse>('/rpc/get_customer_summary', { params })
  return response.data
}

export const useCustomerSummary = (customer_id: Ref<number | undefined>) => {
  const dateInterval = useDateInterval()

  const { data, isLoading, error } = useQuery<CustomerSummary[], unknown, CustomerSummary>({
    queryKey: ['get_customer_summary', dateInterval.start, dateInterval.end, customer_id],
    queryFn: () =>
      fetchCustomerSummary({
        in_start_date: formatApiDate(dateInterval.start.value),
        in_end_date: formatApiDate(dateInterval.end.value),
        in_customer_id: customer_id.value || 0,
      }),
    select: (data): CustomerSummary => {
      return data[0]
    },
    enabled: computed(() => !!customer_id.value), // Only run if customer_id is truthy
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
