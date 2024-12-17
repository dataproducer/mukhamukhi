import { useQuery } from '@tanstack/vue-query'
import { useDateRange } from '@/features/date-range/useDateRange'
import { computed } from 'vue'
import api from './api'

export const ENDPOINTS = {
  daily: {
    discharge: '/rpc/get_fleet_discharge_trend_daily',
    charge: '/rpc/get_fleet_charge_trend_daily',
    duration: '/rpc/get_fleet_duration_trend_daily',
    runtime: '/rpc/get_fleet_runtime_trend_daily',
  },
  hourly: {
    discharge: '/rpc/get_fleet_discharge_trend_hourly',
    charge: '/rpc/get_fleet_charge_trend_hourly',
    duration: '/rpc/get_fleet_duration_trend_hourly',
    runtime: '/rpc/get_fleet_runtime_trend_hourly',
  },
}

type Params = { in_start_date: string; in_end_date: string }
type DataResponse = any // Adjust based on actual API response types

export const fetchMultipleEndpoints = async (
  range: 'hourly' | 'daily',
  params: Params,
): Promise<DataResponse[]> => {
  const endpoints = ENDPOINTS[range]
  const [discharge, charge, duration, runtime] = await Promise.all([
    api.get(endpoints.discharge, { params }),
    api.get(endpoints.charge, { params }),
    api.get(endpoints.duration, { params }),
    api.get(endpoints.runtime, { params }),
  ])
  return [discharge.data, charge.data, duration.data, runtime.data]
}

export const useRadialChartData = () => {
  const dateRange = useDateRange()

  const rangeType = computed(() => {
    // Define what counts as "daily" or "other" here
    return dateRange.interval.value === 'Last day' ? 'hourly' : 'daily'
  })

  const { data, isLoading, error } = useQuery({
    queryKey: ['radialChartData', rangeType.value, dateRange.dateRange],
    queryFn: () =>
      fetchMultipleEndpoints(rangeType.value, {
        in_start_date: dateRange.dateRange.value.startDate,
        in_end_date: dateRange.dateRange.value.endDate,
      }),
    select: (data) => {
      // Combine and transform data as needed for the radial chart
      return {
        discharge: data[0],
        charge: data[1],
        duration: data[2],
        runtime: data[3],
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  })

  return { data, isLoading, error }
}
