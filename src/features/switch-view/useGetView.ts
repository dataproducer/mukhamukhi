import { computed } from 'vue'
import { useRoute } from 'vue-router'

export const useGetView = (fallback: string) => {
  const route = useRoute()
  return {
    view: computed(() => {
      return (route.query.view as string) || fallback
    }),
  }
}
