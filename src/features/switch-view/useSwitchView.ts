import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

export const useSwitchView = (initialView?: 'table') => {
  const route = useRoute()
  const router = useRouter()

  const setView = (value: string) => {
    const view = value
    // if (value === 'plot') {
    //   return router.push({
    //     path: '/plot',
    //     query: {
    //       from: encodeURIComponent(route.fullPath), // or route.fullPath directly if no special chars
    //     },
    //   })
    // }
    // hack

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

  if (route.query.view === 'plot' && !['string', 'pbu'].includes(route.name as string)) {
    setView(initialView || 'table')
  }

  const view = computed(() => {
    if (route.path === '/plot') return 'plot'
    return (route.query.view as string | undefined) || 'table'
  })

  return {
    view,
    setView,
  }
}
