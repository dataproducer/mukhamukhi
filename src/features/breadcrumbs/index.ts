import Breadcrumbs from './Breadcrumbs.vue'
import { useBreadcrumbsStore } from './store'

export type Breadcrumb = { label: string; url: string }
export { Breadcrumbs, useBreadcrumbsStore }
