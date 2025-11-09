import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

export function usePlotSwitchesUrlSync() {
  const route = useRoute()
  const router = useRouter()

  const overlayStringCurrent = computed({
    get() {
      return route.query.stringCurrent === '1'
    },
    set(val: boolean) {
      router.replace({ query: { ...route.query, stringCurrent: val ? '1' : '0' } })
    },
  })

  const singlePointHover = computed({
    get() {
      return (route.query.singlePointHover && route.query.singlePointHover === '0') ? false : true
    },
    set(val: boolean) {
      router.replace({ query: { ...route.query, singlePointHover: val ? '1' : '0' } })
    },
  })

  const showDots = computed({
    get() {
      // default OFF – absence of the param means false
      return route.query.showDots === '1'
    },
    set(val: boolean) {
      router.replace({
        query: { ...route.query, showDots: val ? '1' : '0' },
      })
    },
  })

  return { overlayStringCurrent, singlePointHover, showDots }
}
