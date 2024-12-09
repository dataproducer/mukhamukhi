import { useQuery } from '@tanstack/vue-query'
import { computed } from 'vue'
import api from '@/api'

const fetchSystemCount = async () => {
  const response = await api.get('/vw_system?select=count')
  return response.data
}

const fetchCustomerCount = async () => {
  const response = await api.get('/vw_customer?select=count')
  return response.data
}

const fetchBlockCount = async () => {
  const response = await api.get('/vw_block?select=count')
  return response.data
}

// Use Vue Query to fetch the data
export default () => {
  const {
    data: systems,
    isLoading: systemsLoading,
    error: systemsError,
  } = useQuery({
    queryKey: ['systemsCount'],
    queryFn: fetchSystemCount,
    select: (data) => data[0].count,
  })

  const {
    data: customers,
    isLoading: customersLoading,
    error: customersError,
  } = useQuery({
    queryKey: ['customersCount'],
    queryFn: fetchCustomerCount,
    select: (data) => data[0].count,
  })

  const {
    data: blocks,
    isLoading: blocksLoading,
    error: blocksError,
  } = useQuery({
    queryKey: ['blocksCount'],
    queryFn: fetchBlockCount,
    select: (data) => data[0].count,
  })

  const isLoading = computed(
    () => systemsLoading.value || customersLoading.value || blocksLoading.value,
  )
  const error = computed(() => systemsError.value || customersError.value || blocksError.value)

  return { systems, customers, blocks, isLoading, error }
}
