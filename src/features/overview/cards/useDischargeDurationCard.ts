import { useQuery } from '@tanstack/vue-query'

import { useDateRange } from '@/features/date-range/useDateRange'
import api from '@/api'

const fetchDischargeDuration = async (interval: Ref<number>) => {
  const response = await api.post('/rpc/get_customer_step_summary', {
    days_interval: interval.value,
  })
  return response.data
}

// Use Vue Query to fetch the data
export default () => {
  const dateRange = useDateRange()

  const { data, isLoading, error } = useQuery({
    queryKey: ['chargeDuration', dateRange.intervalValue],
    queryFn: () => fetchDischargeDuration(dateRange.intervalValue),
    select: (data) => ({
      percent_less_than_4: data[0].percent_less_than_4 || 0,
      percent_between_4_and_6: data[0].percent_between_4_and_6 || 0,
      percent_between_6_and_10: data[0].percent_between_6_and_10 || 0,
      percent_greater_than_10: data[0].percent_greater_than_10 || 0,
      global_run_time: data[0].global_run_time || 0,
      avg_discharge_duration: data[0].avg_discharge_duration || 0,
    }),
  })

  return { data, isLoading, error }
}
