import { computed, ref, watch, type Ref } from 'vue'
import { useQuery } from '@tanstack/vue-query'

type MetaResponse = {
  version?: string
}

const META_URL = '/meta.json'

export function useVersionCheck(intervalMs = 60000): {
  updateAvailable: Ref<boolean>
  refreshApp: () => void
} {
  const updateAvailable = ref<boolean>(false)

  const refreshApp = () => {
    ;(window.location.reload as (forceReload?: boolean) => void)(true)
  }

  const { data } = useQuery<string>({
    queryKey: ['app-version-meta'],
    enabled: computed(() => !updateAvailable.value),
    queryFn: async () => {
      const response = await fetch(META_URL, { cache: 'no-store' })
      if (!response.ok) {
        throw new Error('Failed to fetch meta.json')
      }

      const payload = (await response.json()) as MetaResponse
      return payload.version ?? ''
    },
    refetchInterval: intervalMs,
    refetchIntervalInBackground: true,
    retry: true,
  })

  watch(
    data,
    (version) => {
      if (version && version !== __APP_VERSION__) {
        updateAvailable.value = true
      }
    },
    { immediate: true },
  )

  return {
    updateAvailable,
    refreshApp,
  }
}
