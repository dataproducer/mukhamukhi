import { computed, ref } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { useRoute } from 'vue-router'
import api from '../api'

export type Breadcrumb = { label: string; url: string }
export type BreadcrumbLevel = '' | 'customer' | 'system' | 'groups' | 'group' | 'string' | 'pbu'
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
type ApiResponse = ApiBreadcrumb[]

const levels: BreadcrumbLevel[] = ['', 'customer', 'system', 'groups', 'group', 'string', 'pbu']

function inferLevelAndIdFromRoute(route: ReturnType<typeof useRoute>) {
  const segments = route.path.split('/').filter(Boolean)
  const analysisIdx = segments.indexOf('analysis')
  const level = segments[analysisIdx + 1] as BreadcrumbLevel
  const id = Number(segments[analysisIdx + 2]) || 0
  const pos = segments[analysisIdx + 3] ? Number(segments[analysisIdx + 3]) : undefined
  return { level, id, pos }
}

function computeLevelIdsFromApi(data: ApiBreadcrumb | undefined) {
  // Returns an object: { customer, system, groups, group, string, pbu }
  const ids: Record<BreadcrumbLevel, number | undefined> = {
    '': undefined,
    customer: undefined,
    system: undefined,
    groups: undefined,
    group: undefined,
    string: undefined,
    pbu: undefined,
  }
  if (!data) return ids
  ids.customer = data.id
  if (data.systems) {
    ids.system = data.systems.id
    if (data.systems.groups) {
      ids.groups = undefined // Not a single id, but could be set to first group if needed
      const lastGroup = data.systems.groups[data.systems.groups.length - 1]
      if (lastGroup) {
        ids.group = lastGroup.id
        if (lastGroup.strings) {
          ids.string = lastGroup.strings[0]?.id
        }
        if (lastGroup.pbus) {
          ids.pbu = lastGroup.pbus.id
        }
      }
    }
  }
  return ids
}

export const useFetchBreadcrumbs = (
  base: Breadcrumb = { label: 'Analysis Home', url: '/analysis' },
) => {
  const route = useRoute()
  const { level, id, pos } = inferLevelAndIdFromRoute(route)

  const in_level = ref<BreadcrumbLevel>(level)
  const in_id = ref<number>(id)
  const in_pos = ref<number | undefined>(pos)

  const {
    data: apiData,
    isLoading: isBreadcrumbsLoading,
    error: breadcrumbsError,
  } = useQuery<ApiBreadcrumb[], unknown, ApiBreadcrumb>({
    queryKey: ['get_breadcrumbs', in_level, in_id, in_pos],
    queryFn: () => {
      return api
        .get<ApiResponse>('/rpc/get_breadcrumbs', {
          params: {
            in_level: in_level.value,
            in_id: in_id.value,
            in_pos: in_pos.value,
          },
        })
        .then((r) => r.data)
    },
    select: (data) => data[0],
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  })

  const levelIds = computed(() => computeLevelIdsFromApi(apiData.value))

  const breadcrumbs = computed(() => {
    // Always start with the provided base breadcrumb
    const ret: Breadcrumb[] = [base]
    if (!apiData.value) return ret
    // Build flat URLs: {level}/{id}
    if (levelIds.value.customer) {
      ret.push({ label: apiData.value.name, url: `customer/${levelIds.value.customer}` })
    }
    if (levelIds.value.system) {
      ret.push({ label: apiData.value.systems?.name || '', url: `system/${levelIds.value.system}` })
    }
    if (apiData.value.systems?.groups) {
      for (const group of apiData.value.systems.groups) {
        ret.push({
          label: group.type + ' #' + group.name,
          url: `${group.is_leaf ? 'leaf' : 'group'}/${group.id}`,
        })
      }
      const lastGroup = apiData.value.systems.groups[apiData.value.systems.groups.length - 1]
      if (lastGroup.strings) {
        ret.push({
          label: 'String #' + lastGroup.strings[0].num.toString(),
          url: `string/${lastGroup.strings[0].id}`,
        })
      }
      if (lastGroup.pbus) {
        ret.push({
          label: 'PBU #' + lastGroup.pbus.num.toString(),
          url: `pbu/${lastGroup.pbus.id}`,
        })
      }
    }
    // Prepend '/analysis/' to all except the base, and ensure base.url is used for the first breadcrumb
    return ret.map((b, i) =>
      i === 0 ? { ...b, url: base.url } : { ...b, url: `${base.url}/${b.url}` },
    )
  })

  const isLoading = computed(() => isBreadcrumbsLoading.value)
  const error = computed(() => breadcrumbsError.value)
  return {
    level: in_level,
    id: in_id,
    pos: in_pos,
    levelIds,
    breadcrumbs,
    isLoading,
    error,
  }
}
