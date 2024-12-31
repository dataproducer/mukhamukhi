import { type Ref, computed, watch } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import api from './api'

export type Breadcrumb = { label: string; url: string }
type ApiBreadcrumb = {
  id: number
  name: string
  systems?: {
    id: number
    name: string
    inverters?: {
      id: number
      num: number
      blocks?: {
        id: number
        num: number
      }
    }
  }
}
export type BreadcrumbLevel =
  | 'customer'
  | 'system'
  | 'inverter'
  | 'block'
  | 'cube'
  | 'string'
  | 'pbu'
type ApiResponse = ApiBreadcrumb[]

const fetchBreadcrumbs = async (params: {
  in_level: BreadcrumbLevel
  in_id: number
}): Promise<ApiResponse> => {
  const response = await api.get<ApiResponse>('/rpc/get_breadcrumbs', { params })
  return response.data
}

const fetchSiblins = async (params: {
  in_level: BreadcrumbLevel
  in_id: number
}): Promise<ApiResponse> => {
  const response = await api.get<ApiResponse>('/rpc/get_breadcrumbs_with_siblings', { params })
  return response.data
}

export const useFetchBreadcrumbs = (
  level: Ref<BreadcrumbLevel>,
  id?: Ref<number>,
  base: Breadcrumb = { label: 'Analysis Home', url: '/analysis' },
) => {
  const {
    data: breadcrumbsData,
    isLoading: isBreadcrumbsLoading,
    error: breadcrumbsError,
  } = useQuery<ApiBreadcrumb[], unknown, ApiBreadcrumb>({
    queryKey: ['get_breadcrumbs', level, id],
    queryFn: () =>
      fetchBreadcrumbs({
        in_level: level.value,
        in_id: id?.value || 0,
      }),
    select: (data) => {
      return data[0]
    },

    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  })

  const {
    data: siblingsData,
    isLoading: isSiblingsLoading,
    error: siblingsError,
    refetch: refetchSiblings,
  } = useQuery<ApiBreadcrumb[], unknown, ApiBreadcrumb[]>({
    queryKey: ['get_breadcrumbs_with_siblings', level, id],
    queryFn: () =>
      fetchSiblins({
        in_level: level?.value || 'customer',
        in_id: id?.value || 0,
      }),

    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    enabled: false,
  })
  watch(
    [level, id],
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    ([newLevel, newId], [oldLevel, oldId]) => {
      if (newLevel === 'block' && newId !== oldId) refetchSiblings()
    },
    { immediate: true },
  )

  const breadcrumbs = computed(() => {
    const ret = [base]

    if (!breadcrumbsData.value) return ret

    let url = base.url
    if (breadcrumbsData.value.name) {
      url = `${url}/${breadcrumbsData.value.id}`
      ret.push({ label: breadcrumbsData.value.name, url: url })
    }
    if (breadcrumbsData.value.systems) {
      url = `${url}/${breadcrumbsData.value.systems.id}`
      ret.push({ label: breadcrumbsData.value.systems.name, url: url })
    }
    if (breadcrumbsData.value.systems?.inverters) {
      url = `${url}/${breadcrumbsData.value.systems.inverters.id}`
      ret.push({ label: 'Inverter #' + breadcrumbsData.value.systems.inverters.num, url: url })
    }
    if (breadcrumbsData.value.systems?.inverters?.blocks) {
      url = `${url}/${breadcrumbsData.value.systems.inverters.blocks.id}`
      ret.push({
        label: 'Block #' + breadcrumbsData.value.systems.inverters.blocks.num,
        url: url,
      })
    }
    return ret
  })

  const siblings = computed(() => {
    if (level.value !== 'block' || !siblingsData.value || !breadcrumbsData.value) return []

    const url = `${base.url}/${breadcrumbsData.value!.id}/${breadcrumbsData.value!.systems!.id}/${breadcrumbsData.value!.systems!.inverters!.id}`
    return siblingsData.value
      .map((sibling: ApiBreadcrumb) => ({
        label: 'Block #' + sibling.systems!.inverters!.blocks!.num,
        url: `${url}/${sibling.systems!.inverters!.blocks!.id}`,
      }))
      .sort((a, b) => a.label.localeCompare(b.label))
  })

  const isLoading = computed(() => isBreadcrumbsLoading.value && isSiblingsLoading.value)
  const error = computed(() => breadcrumbsError.value && siblingsError.value)
  return {
    breadcrumbs,
    siblings,
    isLoading,
    error,
  }
}
