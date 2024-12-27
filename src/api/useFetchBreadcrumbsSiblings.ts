import { type Ref, computed } from 'vue'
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
  | undefined
type ApiResponse = ApiBreadcrumb[]

const fetchBreadcrumbsSiblings = async (params: {
  in_level: BreadcrumbLevel
  in_id: number
}): Promise<ApiResponse> => {
  const response = await api.get<ApiResponse>('/rpc/get_breadcrumbs_with_siblings', { params })
  return response.data
}

export const useFetchBreadcrumbs = (
  level?: Ref<BreadcrumbLevel>,
  id?: Ref<number>,
  base: Breadcrumb = { label: 'Analysis Home', url: '/analysis' },
) => {
  const { data, isLoading, error } = useQuery<ApiBreadcrumb[], unknown, ApiBreadcrumb>({
    queryKey: ['get_breadcrumbs', level, id],
    queryFn: () =>
      fetchBreadcrumbsSiblings({
        in_level: level?.value || 'customer',
        in_id: id?.value || 0,
      }),
    select: (data) => {
      return data[0]
    },

    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  })

  const breadcrumbs = computed(() => {
    const ret = [base]

    if (!data.value) return ret

    let url = base.url
    if (data.value.name) {
      url = `${url}/${data.value.id}`
      ret.push({ label: data.value.name, url: url })
    }
    if (data.value.systems) {
      url = `${url}/${data.value.systems.id}`
      ret.push({ label: data.value.systems.name, url: url })
    }
    if (data.value.systems?.inverters) {
      url = `${url}/${data.value.systems.inverters.id}`
      ret.push({ label: 'Inverter #' + data.value.systems.inverters.num, url: url })
    }
    if (data.value.systems?.inverters?.blocks) {
      url = `${url}/${data.value.systems.inverters.blocks.id}`
      ret.push({
        label: 'Block #' + data.value.systems.inverters.blocks.num,
        url: url,
      })
    }
    return ret
  })

  return {
    breadcrumbs,
    isLoading,
    error,
  }
}
