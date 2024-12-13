import { useQuery } from '@tanstack/vue-query'
import { computed, type Ref } from 'vue'

import { useDateRange } from '@/features/date-range/useDateRange'
import api from '@/api'

const fetchChargeDischarge = async (interval: Ref<number>) => {
  const response = await api.post('/rpc/get_charge_discharge_energy', {
    days_interval: interval.value,
  })
  return response.data
}
const fetchStoredEnergy = async (interval: Ref<number>) => {
  const response = await api.post('/rpc/get_stored_energy', {
    days_interval: interval.value,
  })
  return response.data
}

const fetchDischargeDuration = async (interval: Ref<number>) => {
  const response = await api.post('/rpc/get_customer_step_summary', {
    days_interval: interval.value,
  })
  return response.data
}

// Use Vue Query to fetch the data
export default () => {
  const dateRange = useDateRange()

  const {
    data: chargeDischarge,
    isLoading: chargeDischargeIsLoading,
    error: chargeDischargeError,
  } = useQuery({
    queryKey: ['chargeDischarge', dateRange.intervalValue],
    queryFn: () => fetchChargeDischarge(dateRange.intervalValue),
    select: (data) => data[0],
  })

  const {
    data: storedEnergy,
    isLoading: storedEnergyIsLoading,
    error: storedEnergyError,
  } = useQuery({
    queryKey: ['storedEnergy', dateRange.intervalValue],
    queryFn: () => fetchStoredEnergy(dateRange.intervalValue),
    select: (data) => data[0],
  })

  const {
    data: dischargeDuration,
    isLoading: dischargeDurationIsLoading,
    error: dischargeDurationError,
  } = useQuery({
    queryKey: ['chargeDuration', dateRange.intervalValue],
    queryFn: () => fetchDischargeDuration(dateRange.intervalValue),
    select: (data) => ({
      percent_less_than_4: data[0].percent_less_than_4 || 0,
      percent_between_4_and_6: data[0].percent_between_4_and_6 || 0,
      percent_between_6_and_10: data[0].percent_between_6_and_10 || 0,
      percent_greater_than_10: data[0].percent_greater_than_10 || 0,
      global_run_time: data[0].global_run_time || 0,
      avg_run_time: data[0].avg_run_time || 0,
    }),
  })

  const isLoading = computed(
    () =>
      chargeDischargeIsLoading.value ||
      storedEnergyIsLoading.value ||
      dischargeDurationIsLoading.value,
  )
  const error = computed(
    () => chargeDischargeError.value || storedEnergyError.value || dischargeDurationError.value,
  )

  return { chargeDischarge, storedEnergy, dischargeDuration, isLoading, error }
}
