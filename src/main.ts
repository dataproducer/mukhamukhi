// import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import VueApexCharts from 'vue3-apexcharts'
import { VueQueryPlugin, QueryClient } from '@tanstack/vue-query'
import { vOnClickOutside } from '@vueuse/components'

import App from './App.vue'
import router from './router'

import 'uno.css'
// import '@unocss/reset/eric-meyer.css'
import '@unocss/reset/tailwind-compat.css'
import '@/assets/css/global.css'
import { vSkeleton } from '@/directives/skeleton'

const app = createApp(App)

app.use(createPinia())
app.use(router)

// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
app.use(VueApexCharts)

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
    },
  },
})
app.use(VueQueryPlugin, { queryClient })
app.directive('on-click-outside', vOnClickOutside)
app.directive('skeleton', vSkeleton)

app.mount('#app')
