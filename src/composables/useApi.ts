import axios from 'axios'
import { ref } from 'vue'

export function useApi() {
  // Determine the base URL based on environment
  const baseURL = '/api'

  // Create an Axios instance
  const api = axios.create({
    baseURL,
    headers: {
      'Content-Type': 'application/json', // Default Content-Type header
    },
  })

  const error = ref<null | string>(null)
  const loading = ref(false)
  const data = ref<any>(null)

  const request = async (
    method: 'get' | 'post' | 'put' | 'delete',
    url: string,
    payload: any = null,
  ) => {
    loading.value = true
    error.value = null
    data.value = null

    try {
      const response = await api.request({
        method,
        url,
        data: payload,
      })
      data.value = response.data
    } catch (err: any) {
      error.value = err.response?.data?.message || err.message || 'An error occurred'
    } finally {
      loading.value = false
    }
  }

  return { api, request, error, loading, data }
}
