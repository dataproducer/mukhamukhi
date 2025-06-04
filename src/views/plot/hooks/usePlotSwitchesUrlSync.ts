import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

export function usePlotSwitchesUrlSync() {
  const route = useRoute()
  const router = useRouter()

  // Always use defaults if missing
  const overlayStringCurrent = ref(route.query.stringCurrent === '1')
  const singlePointHover = ref(route.query.singlePointHover === '1')

  // Always keep both in URL (for sharing/bookmarking)
  watch(
    [overlayStringCurrent, singlePointHover],
    ([stringCurrent, singleHover]) => {
      const newQuery = { ...route.query }
      newQuery.stringCurrent = stringCurrent ? '1' : '0'
      newQuery.singlePointHover = singleHover ? '1' : '0'
      router.replace({ query: newQuery })
    },
    { immediate: true },
  )

  return { overlayStringCurrent, singlePointHover }
}
