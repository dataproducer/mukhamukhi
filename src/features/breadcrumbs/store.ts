import { defineStore } from 'pinia'
import { ref, nextTick } from 'vue'

export type Breadcrumb = { label: string; url: string }

export const useBreadcrumbsStore = defineStore('breadcrumbs', () => {
  const breadcrumbs = ref<Breadcrumb[]>([])

  const setBreadcrumbs = (newBreadcrumbs: Breadcrumb[]) => {
    console.log('Setting breadcrumbs:', newBreadcrumbs)
    breadcrumbs.value = newBreadcrumbs
    nextTick()
  }

  return { breadcrumbs, setBreadcrumbs }
})
