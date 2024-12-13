import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

export const useSwitchView = (views: Record<string, string>) => {
  const route = useRoute()
  const router = useRouter()

  const setView = (value: keyof typeof views) => {
    router.push({
      query: {
        ...route.query,
        view: value,
      },
    })
  }
  const view = computed(() => {
    return (route.query.view as string) || views[Object.keys(views)[0]]
  })

  return {
    view,
    views,
    setView,
  }
}
