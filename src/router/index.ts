import { createRouter, createWebHistory } from 'vue-router'

import NotFoundView from '@/views/NotFoundView.vue'

import MainLayout from '@/views/MainLayout.vue'

// Overview
import OverviewLayout from '@/views/overview/OverviewLayout.vue'

// Intelligence
import IntelligenceLayout from '@/views/intelligence/IntelligenceLayout.vue'

// Analysis
// import AnalysisHome from '@/views/analysis/HomeView.vue'
import AnalysisLayout from '@/views/analysis/AnalysisLayout.vue'

import LoginView from '@/views/LoginView.vue'
import LogoutView from '@/views/LogoutView.vue'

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
        path: '/overview/:system_id?',
        name: 'overview',
        component: OverviewLayout,
      },
      {
        path: '/analysis',
        name: 'analysis',
        meta: { breadcrumb: 'Analysis Home' },
        component: AnalysisLayout,
        children: [
          {
            name: 'fleet',
            path: '',
            component: () => import('@/views/analysis/Fleet.vue'),
          },
          {
            name: 'customer',
            path: 'customer/:customerId',
            component: () => import('@/views/analysis/Customer.vue'),
          },
          {
            name: 'system',
            path: 'customer/:customerId/system/:systemId',
            component: () => import('@/views/analysis/System.vue'),
          },
          {
            name: 'squares',
            path: 'customer/:customerId/system/:systemId/path/:groupId*/leaf/:leafId',
            component: () => import('@/views/analysis/Leaf.vue'),
            children: [
              {
                name: 'leaf',
                path: '',
                component: () => import('@/views/analysis/Group.vue'),
              },
              {
                name: 'string',
                path: 'string/:stringId',
                component: () => import('@/views/analysis/String.vue'),
              },
              {
                name: 'pbu',
                path: 'string/:stringId/pbu/:pbuId',
                component: () => import('@/views/analysis/Pbu.vue'),
              },
            ],
          },

          {
            name: 'path',
            path: 'customer/:customerId/system/:systemId/path/:groupId*',
            component: () => import('@/views/analysis/Path.vue'),
          },
        ],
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
      {
        path: '/landing',
        name: 'landing',
        component: LoginView,
      },
      {
        path: '/logout',
        name: 'logout',
        component: LogoutView,
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

export default router
