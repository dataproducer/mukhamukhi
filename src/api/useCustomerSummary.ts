import { useQuery } from '@tanstack/vue-query'
import { useDateRange } from '@/features/date-range/useDateRange'
import { type Ref } from 'vue'
import api from './api'

export type CustomerSummary = {
  system_count: number
  inverter_count: number
  string_count: number
  string_active_count: number
  string_inactive_count: number
  nameplate_sum: number
  total_stored_energy: number
  average_soc: number
  minimum_soc: number
  maximum_soc: number
  global_discharge_energy: number
  global_charge_energy: number
  discharge_percentage_less_4: number
  discharge_percentage_between_4_6: number
  discharge_percentage_between_6_10: number
  discharge_percentage_greater_10: number
  global_run_time_hours: number
  average_discharge_duration: number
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

// Composable
export const useCustomerSummary = (customer_id: Ref<number>) => {
  const dateRange = useDateRange()

  const { data, isLoading, error } = useQuery<CustomerSummary[], unknown, CustomerSummary>({
    queryKey: ['get_customer_summary', dateRange.dateRange, customer_id],
    queryFn: () =>
      fetchCustomerSummary({
        in_start_date: dateRange.dateRange.value.startDate,
        in_end_date: dateRange.dateRange.value.endDate,
        in_customer_id: customer_id.value,
      }),
    select: (data): CustomerSummary => {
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
