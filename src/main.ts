// import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import VueApexCharts from 'vue3-apexcharts'

import App from './App.vue'
import router from './router'

import * as d3 from 'd3'
window.d3v4 = d3

import 'uno.css'
// import '@unocss/reset/eric-meyer.css'
import '@unocss/reset/tailwind-compat.css'
import '@/assets/css/global.css'

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.use(VueApexCharts)

app.mount('#app')
