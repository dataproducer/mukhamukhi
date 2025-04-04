import { type Ref, computed, ref } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { useRoute } from 'vue-router'
import api from '../api'

export type Breadcrumb = { label: string; url: string }
type ApiBreadcrumb = {
  id: number
  name: string
  systems?: {
    id: number
    name: string
    groups?: [
      {
        id: number
        name: number
        type: string
        is_leaf: boolean
        strings?: [
          {
            id: number
            num: number
          },
        ]
        pbus?: {
          id: number
          num: number
        }
      },
    ]
  }
}

export type BreadcrumbLevel = '' | 'customer' | 'system' | 'groups' | 'group' | 'string' | 'pbu'
type ApiResponse = ApiBreadcrumb[]

const levels = ['', 'customer', 'system', 'groups', 'group', 'string', 'pbu'] as const

const fetchBreadcrumbs = async (params: {
  in_level: BreadcrumbLevel
  in_id: number
  in_pos?: number
}): Promise<ApiResponse> => {
  const response = await api.get<ApiResponse>('/rpc/get_breadcrumbs', { params })
  return response.data
}

export const useFetchBreadcrumbs = (
  level: Ref<BreadcrumbLevel>,
  id?: Ref<number>,
  base: Breadcrumb = { label: 'Analysis Home', url: '/analysis' },
) => {
  const route = useRoute()
  const lastBreadcrumbs = ref<Breadcrumb[]>([]) // Cache for the last breadcrumbs
  const in_id = computed(
    () => (level.value === 'pbu' ? Number(route.params.stringId) : id?.value) || 0,
  )
  const in_pos = computed(() => Number(route.params.pbuId) || undefined)
  const {
    data: breadcrumbsData,
    isLoading: isBreadcrumbsLoading,
    error: breadcrumbsError,
  } = useQuery<ApiBreadcrumb[], unknown, ApiBreadcrumb>({
    queryKey: ['get_breadcrumbs', level, in_id, in_pos],
    queryFn: () => {
      return fetchBreadcrumbs({
        in_level: level.value,
        in_id: in_id.value,
        in_pos: in_pos.value,
      })
    },
    select: (data) => {
      return data[0]
    },

    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  })

  const breadcrumbs = computed(() => {
    const ret = [base]

    if (!breadcrumbsData.value) {
      const stored = (lastBreadcrumbs.value || []).slice(0, levels.indexOf(level.value) + 1)
      return stored.length ? stored : ret
    }

    let url = base.url
    if (breadcrumbsData.value.name) {
      url = `${url}/customer/${breadcrumbsData.value.id}`
      ret.push({ label: breadcrumbsData.value.name, url: url })
    }
    if (breadcrumbsData.value.systems) {
      url = `${url}/system/${breadcrumbsData.value.systems.id}`
      ret.push({ label: breadcrumbsData.value.systems.name, url: url })
    }

    if (breadcrumbsData.value.systems?.groups) {
      url = `${url}/path`
      for (const group of breadcrumbsData.value.systems.groups) {
        url = `${url}${group.is_leaf ? '/leaf' : ''}/${group.id}`
        ret.push({ label: group.type + ' #' + group.name, url: url })
      }

      const lastGroup =
        breadcrumbsData.value.systems.groups[breadcrumbsData.value.systems.groups.length - 1]

      if (lastGroup.strings) {
        url = `${url}/string/${lastGroup.strings[0].id}`
        ret.push({ label: 'String #' + lastGroup.strings[0].num.toString(), url: url })
      }
      if (lastGroup.pbus) {
        url = `${url}/pby/${lastGroup.pbus.id}`
        ret.push({ label: 'PBU #' + lastGroup.pbus.num.toString(), url: url })
      }
    }

    lastBreadcrumbs.value = ret
    return ret
  })

  const isLoading = computed(() => isBreadcrumbsLoading.value)
  const error = computed(() => breadcrumbsError.value)
  return {
    level,
    breadcrumbs,
    isLoading,
    error,
  }
}
