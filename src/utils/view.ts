import { useRoute, useRouter } from 'vue-router'
import { useSwitchView, type View } from '../features/switch-view/useSwitchView'

export const redirectToAllowedView = (allowedViews: View[], defaultView?: View) => {
  const route = useRoute()
  const router = useRouter()
  const { view } = useSwitchView()

  const currentView = view.value as View
  if (!allowedViews.includes(currentView)) {
    const targetView = defaultView || allowedViews[0]

    router.replace({
      query: {
        ...route.query,
        view: targetView,
      },
    })
  }
}
