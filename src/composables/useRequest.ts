import axios, { type AxiosInstance, type AxiosRequestConfig, type AxiosResponse } from 'axios'
import { ref, type Ref } from 'vue'

export function createApiInstance(baseURL = '/api') {
  const api: AxiosInstance = axios.create({
    baseURL,
    headers: {
      'Content-Type': 'application/json',
    },
  })

  return {
    api,
  }
}

export const useRequest = <TResponse, TPayload>() => {
  return async (
    config: AxiosRequestConfig<TPayload>,
  ): Promise<{
    data: Ref<TResponse | null>
    error: Ref<string | null>
    loading: Ref<boolean>
  }> => {
    const data: Ref<TResponse | null> = ref(null)
    const error = ref<string | null>(null)
    const loading = ref(false)

    loading.value = true
    error.value = null

    try {
      const { api } = createApiInstance()
      const response: AxiosResponse<TResponse> = await api.request(config)
      data.value = response.data
    } catch (err) {
      if (axios.isAxiosError(err)) {
        error.value = err.response?.data?.message || err.message || 'An error occurred'
      } else {
        error.value = 'Unexpected error'
        console.error(err)
      }
    } finally {
      loading.value = false
    }

    return { data, error, loading }
  }
}
