import { createRouter, createWebHistory } from 'vue-router'

import NotFoundView from '@/views/NotFoundView.vue'
import UIView from '@/views/UIView.vue'

import MainLayout from '@/layouts/MainLayout.vue'

// Overview
import OverviewLayout from '@/layouts/OverviewLayout.vue'
import OverviewGrid from '@/views/overview/Grid.vue'
import OverviewRadial from '@/views/overview/Radial.vue'
import OverviewPlot from '@/views/overview/Plot.vue'

// Intelligence
import IntelligenceLayout from '@/layouts/IntelligenceLayout.vue'

// Analysis
import AnalysisLayout from '@/layouts/AnalysisLayout.vue'

const routes = [
  {
    path: '/',
    redirect: '/overview',
  },
  {
    path: '/',
    component: MainLayout,
    children: [
      {
        path: 'overview',
        component: OverviewLayout,
        redirect: '/overview/radial',
        children: [
          { path: 'radial', name: 'OverviewRadial', component: OverviewRadial },
          { path: 'plot', name: 'OverviewPlot', component: OverviewPlot },
          { path: 'grid', name: 'OverviewGrid', component: OverviewGrid },
        ],
      },
      {
        path: '/analysis',
        name: 'analysis',
        component: AnalysisLayout,
      },
      {
        path: '/intelligence',
        name: 'intelligence',
        component: IntelligenceLayout,
      },
      {
        path: '/:pathMatch(.*)*',
        name: 'NotFound',
        component: NotFoundView,
      },
    ],
  },
]
if (import.meta.env.VITE_APP_ENV === 'dev') {
  routes.push({
    path: '/ui/:componentName?',
    component: UIView,
    children: [
      {
        path: ':componentName?',
        name: 'ui',
        component: UIView,
      },
    ],
  })
}
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

export default router
