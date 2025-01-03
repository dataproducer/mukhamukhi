import { type Ref, computed, watch, ref } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { useRoute } from 'vue-router'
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
        cubes?: {
          id: number
          num: number
          strings?: {
            id: number
            num: number
            pbus?: {
              id: number
              num: number
            }
          }
        }
      }
    }
  }
}
type ApiSiblings = {
  id: number
  name: string
  systems?: {
    id: number
    name: string
    inverters?: {
      id: number
      num: number
      blocks?: { id: number; num: number }[]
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

const levels = ['customer', 'system', 'inverter', 'block', 'cube', 'string', 'pbu'] as const

const fetchBreadcrumbs = async (params: {
  in_level: BreadcrumbLevel
  in_id: number
  in_pos?: number
}): Promise<ApiResponse> => {
  const response = await api.get<ApiResponse>('/rpc/get_breadcrumbs', { params })
  return response.data
}

const fetchSiblins = async (params: {
  in_level: BreadcrumbLevel
  in_id: number
}): Promise<ApiSiblings[]> => {
  const response = await api.get<ApiSiblings[]>('/rpc/get_breadcrumbs_with_siblings', { params })
  return response.data
}

export const useFetchBreadcrumbs = (
  level: Ref<BreadcrumbLevel>,
  id?: Ref<number>,
  base: Breadcrumb = { label: 'Analysis Home', url: '/analysis' },
) => {
  const route = useRoute()
  const lastBreadcrumbs = ref<Breadcrumb[]>([]) // Cache for the last breadcrumbs
  const lastSiblings = ref<Breadcrumb[]>([]) // Cache for the last siblings
  const {
    data: breadcrumbsData,
    isLoading: isBreadcrumbsLoading,
    error: breadcrumbsError,
  } = useQuery<ApiBreadcrumb[], unknown, ApiBreadcrumb>({
    queryKey: ['get_breadcrumbs', level, id],
    queryFn: () =>
      fetchBreadcrumbs({
        in_level: level.value,
        in_id: (level.value === 'pbu' ? Number(route.params.stringId) : id?.value) || 0,
        in_pos: Number(route.params.pbuId) || undefined,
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
  } = useQuery<ApiSiblings[], unknown, ApiSiblings[]>({
    queryKey: ['get_breadcrumbs_with_siblings', 'block', route.params.blockId],
    queryFn: () =>
      fetchSiblins({
        in_level: 'block',
        in_id: Number(route.params.blockId),
      }),

    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    enabled: false,
  })

  watch(
    () => route.params.blockId,
    (newValue) => {
      if (newValue) refetchSiblings()
    },
    { immediate: true },
  )

  const breadcrumbs = computed(() => {
    const ret = [base]

    if (!breadcrumbsData.value) {
      const stored = (lastBreadcrumbs.value || []).slice(0, levels.indexOf(level.value) + 2)
      return stored.length ? stored : ret
    }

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
    if (breadcrumbsData.value.systems?.inverters?.blocks?.cubes) {
      url = `${url}/${breadcrumbsData.value.systems.inverters.blocks.cubes.id}`
      ret.push({
        label: 'Cube #' + breadcrumbsData.value.systems.inverters.blocks.cubes.num,
        url: url,
      })
    }
    if (breadcrumbsData.value.systems?.inverters?.blocks?.cubes?.strings) {
      url = `${url}/${breadcrumbsData.value.systems.inverters.blocks.cubes.strings.id}`
      ret.push({
        label: 'String #' + breadcrumbsData.value.systems.inverters.blocks.cubes.strings.num,
        url: url,
      })
    }
    if (breadcrumbsData.value.systems?.inverters?.blocks?.cubes?.strings?.pbus) {
      url = `${url}/${breadcrumbsData.value.systems.inverters.blocks.cubes.strings.pbus.id}`
      ret.push({
        label: 'PBU #' + breadcrumbsData.value.systems.inverters.blocks.cubes.strings.pbus.num,
        url: url,
      })
    }
    lastBreadcrumbs.value = ret
    return ret
  })

  const siblings = computed(() => {
    if (!siblingsData.value?.[0] || !breadcrumbsData.value || levels.indexOf(level.value) < 3)
      return lastSiblings.value || []
    const url = `${base.url}/${breadcrumbsData.value!.id}/${breadcrumbsData.value!.systems!.id}/${breadcrumbsData.value!.systems!.inverters!.id}`
    const blocks = siblingsData.value[0].systems?.inverters?.blocks || []
    const siblings = blocks
      .map((sibling) => ({
        label: 'Block #' + sibling.num,
        url: `${url}/${sibling.id}`,
      }))
      .sort((a, b) => a.label.localeCompare(b.label))

    lastSiblings.value = siblings
    return siblings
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
