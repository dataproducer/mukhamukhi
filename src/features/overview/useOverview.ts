import { useQuery } from '@tanstack/vue-query'
import { defineStore } from 'pinia'
import { useDateRange } from '@/features/date-range/useDateRange'

import api from '@/api'

const fetchOverview = async (params: { in_start_date: string; in_end_date: string }) => {
  const response = await api.get('/rpc/get_fleet_summary', { params })
  return response.data
}

export default defineStore('overview', () => {
  const dateRange = useDateRange()

  const { data, isLoading, error } = useQuery({
    queryKey: ['chargeDischarge', dateRange.dateRange],
    queryFn: () =>
      fetchOverview({
        in_start_date: dateRange.dateRange.value.startDate,
        in_end_date: dateRange.dateRange.value.endDate,
      }),
    select: (data) => {
      console.log(data)
      return data[0]
    },
  })

  return {
    data,
    isLoading,
    error,
  }
})
