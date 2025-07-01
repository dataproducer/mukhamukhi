import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { api } from '@/api'
import { e } from 'unocss'

export type Breadcrumb = { label: string; url: string }
export type BreadcrumbLevel = '' | 'customer' | 'system' | 'groups' | 'group' | 'string' | 'pbu'

interface ApiGroup {
  id: number
  name: number
  type: string
  is_leaf: boolean
  strings?: Array<{ id: number; num: number }>
  pbus?: { id: number; num: number }
}

interface ApiSystems {
  id: number
  name: string
  groups?: ApiGroup[]
}

interface ApiBreadcrumb {
  id: number
  name: string
  systems?: ApiSystems
}

// const levels: BreadcrumbLevel[] = ['', 'customer', 'system', 'groups', 'group', 'string', 'pbu']

function inferLevelAndIdFromRoute(route: ReturnType<typeof useRoute>) {
  const segments = route.path.split('/').filter(Boolean)
  const analysisIdx = segments.indexOf('analysis')
  const _level = segments[analysisIdx + 1] as BreadcrumbLevel
  const level = _level === 'groups' ? 'group' : segments[analysisIdx + 3] ? 'pbu' : _level
  const id = Number(segments[analysisIdx + 2]) || 0
  const pos = segments[analysisIdx + 3] ? Number(segments[analysisIdx + 3]) : undefined
  return { level, id, pos }
}

function computeLevelIdsFromApi(data: ApiBreadcrumb | undefined) {
  const ids: Record<BreadcrumbLevel, number | undefined> & { is_leaf?: boolean } = {
    '': undefined,
    customer: undefined,
    system: undefined,
    groups: undefined,
    group: undefined,
    string: undefined,
    pbu: undefined,
    is_leaf: undefined,
  }
  if (!data) return ids
  ids.customer = data.id
  if (data.systems) {
    ids.system = data.systems.id
    if (data.systems.groups) {
      ids.groups = undefined
      const lastGroup = data.systems.groups[data.systems.groups.length - 1]
      if (lastGroup) {
        ids.group = lastGroup.id
        ids.is_leaf = lastGroup.is_leaf

        if (lastGroup.strings) {
          ids.string = lastGroup.strings[0]?.id
        }
        if (lastGroup.pbus) {
          ids.pbu = lastGroup.pbus.num
        }
      }
    }
  }
  return ids
}

export const useBreadcrumbsStore = defineStore('breadcrumbs', () => {
  const route = useRoute()
  const level = ref<BreadcrumbLevel>('')
  const id = ref<number>(0)
  const pos = ref<number | undefined>(undefined)
  const apiData = ref<ApiBreadcrumb | null>(null)
  const isLoading = ref(false)
  const error = ref<unknown>(null)

  function updateFromRoute() {
    const inferred = inferLevelAndIdFromRoute(route)
    level.value = inferred.level
    id.value = inferred.id
    pos.value = inferred.pos
  }

  async function fetchBreadcrumbs() {
    isLoading.value = true
    error.value = null
    try {
      const response = await api.get<ApiBreadcrumb[]>('/rpc/get_breadcrumbs', {
        params: {
          in_level: level.value,
          in_id: id.value,
          in_pos: pos.value,
        },
      })
      apiData.value = response.data[0] || null
    } catch (e) {
      error.value = e
    } finally {
      isLoading.value = false
    }
  }

  watch(
    () => route.path,
    async () => {
      updateFromRoute()
      if (level.value) {
        await fetchBreadcrumbs()
      } else {
        apiData.value = null
      }
    },
    { immediate: true },
  )

  const levelIds = computed(() => computeLevelIdsFromApi(apiData.value || undefined))

  const breadcrumbs = computed(() => {
    const base: Breadcrumb = { label: 'Analysis Home', url: '/analysis' }
    const ret: Breadcrumb[] = [base]
    if (!apiData.value) return ret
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
          url: `${group.is_leaf ? 'group' : 'groups'}/${group.id}`,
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
    return ret.map((b, i) =>
      i === 0 ? { ...b, url: base.url } : { ...b, url: `/analysis/${b.url}` },
    )
  })

  return {
    level,
    id,
    pos,
    apiData,
    isLoading,
    error,
    levelIds,
    breadcrumbs,
    updateFromRoute,
    fetchBreadcrumbs,
  }
})
