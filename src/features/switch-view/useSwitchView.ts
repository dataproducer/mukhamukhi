import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

export const useSwitchView = (initialView?: 'table') => {
  const route = useRoute()
  const router = useRouter()

  const setView = (value: string) => {
    router.push({
      query: {
        ...route.query,
        view: value,
      },
    })
  }
  if (initialView) setView(initialView)

  const view = computed(() => {
    return (route.query.view as string | undefined) || 'table'
  })

  return {
    view,
    setView,
  }
}
