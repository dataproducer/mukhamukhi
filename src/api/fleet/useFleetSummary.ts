import { useQuery } from '@tanstack/vue-query'
import { useDateInterval } from '@/features/date-interval/useDateInterval'
import api from '../api'

export type FleetSummary = {
  // Systems
  count_customer: number
  count_system: number

  // Average Discharge Duration
  average_discharge_duration: number
  discharge_percentage_between_4_6: number
  discharge_percentage_between_6_10: number
  discharge_percentage_greater_10: number
  discharge_percentage_less_4: number

  // Global Energy
  global_charge_energy: number
  global_discharge_energy: number
  global_run_time_hours: number

  // Power ??
  sum_nameplate: number
  total_stored_energy: number

  // SoC
  avg_soc: number
  max_soc: number
  min_soc: number

  // temperature
  avg_temperature: number
  min_temperature: number
  min_temperature_system_id: number // the system_id of the min_temperature source value
  max_temperature: number
  max_temperature_system_id: number // the system_id of the max_temperature source value
}

type ApiResponse = FleetSummary[]

const fetchFleetSummary = async (params: {
  in_start_date: string
  in_end_date: string
}): Promise<ApiResponse> => {
  const response = await api.get<ApiResponse>('/rpc/get_fleet_summary', { params })
  return response.data
}

export const useFleetSummary = () => {
  const dateInterval = useDateInterval()

  const { data, isLoading, error } = useQuery<FleetSummary[], unknown, FleetSummary>({
    queryKey: ['get_fleet_summary', dateInterval.start, dateInterval.end],
    queryFn: () =>
      fetchFleetSummary({
        in_start_date: dateInterval.startUTC.value.toISOString(),
        in_end_date: dateInterval.endUTC.value.toISOString(),
      }),
    select: (data): FleetSummary => {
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
