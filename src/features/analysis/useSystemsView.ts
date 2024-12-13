import { useQuery, type UseQueryOptions } from '@tanstack/vue-query'
import { useDateRange } from '@/features/date-range/useDateRange'
import api from '@/api'

// Define API response and payload types
export type AnalysisSystemView = {
  customer_count: number
  system_count: number
  block_count: number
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

type ApiResponse = AnalysisSystemView[] // Assuming an array response

// Fetch function with explicit return type
const fetchAnalysisSystems = async (params: {
  in_start_date: string
  in_end_date: string
}): Promise<ApiResponse> => {
  const response = await api.get<ApiResponse>('/rpc/get_fleet_summary', { params })
  return response.data
}

// Composable
export const useSystemsView = () => {
  const dateRange = useDateRange()

  const { data, isLoading, error } = useQuery<AnalysisSystemView[], unknown, AnalysisSystemView>({
    queryKey: ['get_fleet_summary', dateRange.dateRange],
    queryFn: () =>
      fetchAnalysisSystems({
        in_start_date: dateRange.dateRange.value.startDate,
        in_end_date: dateRange.dateRange.value.endDate,
      }),
    select: (data): AnalysisSystemView => {
      return data[0]
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnMount: false, // Don't re-fetch on mount
    refetchOnWindowFocus: false, // Don't re-fetch on focus
  })

  return {
    data,
    isLoading,
    error,
  }
}
