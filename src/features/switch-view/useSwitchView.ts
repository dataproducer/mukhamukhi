import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

export const VIEWS = ['table', 'trend', 'plot'] as const
export type View = (typeof VIEWS)[number]

export const useSwitchView = () => {
  const route = useRoute()
  const router = useRouter()

  const setView = (value: string) => {
    const view = value

    // If we're currently in /plot and have a "from", decode and redirect back
    if (route.path === '/plot' && typeof route.query.from === 'string') {
      const url = new URL(decodeURIComponent(route.query.from), window.location.origin)
      const path = url.pathname
      const searchParams = new URLSearchParams(url.search)

      searchParams.set('view', value)

      const query = Object.fromEntries(searchParams.entries())

      return router.push({ path, query })
    }

    // normal view switch
    router.push({
      query: {
        ...route.query,
        view,
      },
    })
  }

  // if (route.query.view === 'plot' && !['string'].includes(route.name as string)) {
  //   setView(initialView || 'table')
  // }

  const view = computed(() => {
    if (route.path === '/plot') return 'plot'

    const queryView = route.query.view as string | undefined
    if (queryView) return queryView
    if (route.name === 'pbu') return 'trend'
    return 'table'
  })

  return {
    view,
    setView,
  }
}
