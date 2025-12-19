import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useSystemCycleGroupSummary, useSystemCycleSummary } from '@/api'
import type { Breadcrumb } from '@/features/breadcrumbs'

type BreadcrumbLevel = '' | 'system' | 'cycle'

function toNumber(val: unknown): number | undefined {
  const candidate = Array.isArray(val) ? val[0] : val
  const num = Number(candidate)
  return Number.isFinite(num) ? num : undefined
}

function inferLevelAndIds(route: ReturnType<typeof useRoute>) {
  const segments = route.path.split('/').filter(Boolean)
  const intelligenceIdx = segments.indexOf('intelligence')
  if (intelligenceIdx === -1)
    return { level: '' as BreadcrumbLevel, systemId: undefined, cycleId: undefined }

  const systemId = toNumber(route.params.systemId ?? segments[intelligenceIdx + 2])
  const cycleId = toNumber(route.params.cycleId ?? segments[intelligenceIdx + 3])
  const nextSegment = segments[intelligenceIdx + 1]

  const level: BreadcrumbLevel =
    nextSegment === 'detail' && cycleId
      ? 'cycle'
      : nextSegment === 'system' && systemId
        ? 'system'
        : ''

  return { level, systemId, cycleId }
}

export const useBreadcrumbsStore = defineStore('intelligence-breadcrumbs', () => {
  const route = useRoute()

  const level = ref<BreadcrumbLevel>('')
  const systemId = ref<number | undefined>(undefined)
  const cycleId = ref<number | undefined>(undefined)
  const systemSummarySystemId = computed(() =>
    level.value === 'system' ? systemId.value : undefined,
  )

  const {
    data: cycleGroupSummary,
    isLoading: isCycleGroupSummaryLoading,
    error: cycleGroupSummaryError,
  } = useSystemCycleGroupSummary(cycleId)

  const {
    data: systemCycleSummary,
    isLoading: isSystemCycleSummaryLoading,
    error: systemCycleSummaryError,
  } = useSystemCycleSummary(systemSummarySystemId)

  const fallbackSystemLabel = computed(() =>
    systemId.value ? `System #${systemId.value}` : 'System',
  )

  function updateFromRoute() {
    const inferred = inferLevelAndIds(route)
    level.value = inferred.level
    systemId.value = inferred.systemId
    cycleId.value = inferred.cycleId
  }

  watch(
    () => cycleGroupSummary.value?.system_id,
    (summarySystemId) => {
      if (level.value === 'cycle' && !systemId.value && summarySystemId) {
        systemId.value = summarySystemId
      }
    },
  )

  watch(
    () => route.path,
    () => {
      updateFromRoute()
    },
    { immediate: true },
  )

  const systemName = computed(() => {
    if (!level.value) return null
    if (level.value === 'cycle') {
      return cycleGroupSummary.value?.system_name ?? fallbackSystemLabel.value
    }
    if (level.value === 'system') {
      return systemCycleSummary.value?.system_name ?? fallbackSystemLabel.value
    }
    return null
  })

  const isLoading = computed(() => {
    if (level.value === 'cycle') return isCycleGroupSummaryLoading.value
    if (level.value === 'system') return isSystemCycleSummaryLoading.value
    return false
  })

  const error = computed(() => {
    if (level.value === 'cycle') return cycleGroupSummaryError.value
    if (level.value === 'system') return systemCycleSummaryError.value
    return null
  })

  const breadcrumbs = computed(() => {
    const base: Breadcrumb = { label: 'Intelligence', url: '/intelligence' }
    const ret: Breadcrumb[] = [base]

    if (systemId.value) {
      ret.push({
        label: systemName.value ?? fallbackSystemLabel.value,
        url: `/intelligence/system/${systemId.value}`,
      })
    }

    if (cycleId.value) {
      const cycleUrl = systemId.value
        ? `/intelligence/detail/${systemId.value}/${cycleId.value}`
        : `/intelligence/detail/${cycleId.value}`
      ret.push({
        label: `Cycle ID ${cycleId.value}`,
        url: cycleUrl,
      })
    }

    return ret
  })

  return {
    level,
    systemId,
    cycleId,
    systemName,
    isLoading,
    error,
    breadcrumbs,
    updateFromRoute,
  }
})
