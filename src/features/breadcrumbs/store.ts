import { defineStore } from 'pinia'
import { ref, watch, computed } from 'vue'
import { useRoute } from 'vue-router'

type Breadcrumb = {
  label: string
  url: string
}

export const useBreadcrumbsStore = defineStore('breadcrumbs', () => {
  const breadcrumbs = ref<Breadcrumb[]>([])
  const route = useRoute()

  const updateBreadcrumbs = (breadcrumb: Breadcrumb) => {
    const pathSegments = route.path.split('/').filter(Boolean)
    breadcrumbs.value = breadcrumbs.value.slice(0, pathSegments.length - 1)
    breadcrumbs.value.push(breadcrumb)
  }

  watch(
    () => route.path,
    () => {
      const pathSegments = route.path.split('/').filter(Boolean)
      breadcrumbs.value = breadcrumbs.value.slice(0, pathSegments.length)
    },
  )

  return {
    breadcrumbs,
    updateBreadcrumbs,
    last: computed(() => breadcrumbs.value[breadcrumbs.value.length - 1]),
  }
})
