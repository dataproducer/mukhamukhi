import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import NotFoundView from '../views/NotFoundView.vue'
import MainLayout from '../layouts/MainLayout.vue'
import UIView from '../views/UIView.vue'
import IntelligenceView from '@/views/IntelligenceView.vue'
import AnalysisView from '@/views/AnalysisView.vue'

import TestView from '../views/TestView.vue'

const routes = [
  {
    path: '/',
    component: MainLayout,
    children: [
      {
        path: '/',
        component: HomeView,
      },
      {
        path: '/analysis',
        name: 'analysis',
        component: AnalysisView,
      },
      {
        path: '/intelligence',
        name: 'intelligence',
        component: IntelligenceView,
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
  routes.push(
    {
      path: '/ui/:componentName?',
      component: UIView,
      children: [
        {
          path: ':componentName?',
          name: 'ui',
          component: UIView,
        },
      ],
    },
    {
      path: '/',
      component: MainLayout,
      children: [
        {
          name: 'test',
          component: TestView,
          path: '/test',
        },
      ],
    },
  )
}
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

export default router
