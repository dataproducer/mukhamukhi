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
import RealTimeLayout from '@/views/real-time/RealTimeLayout.vue'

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
        path: 'analysis',
        name: 'analysis',
        meta: { breadcrumb: 'Analysis Home' },
        component: AnalysisLayout,
        children: [
          {
            path: '',
            name: 'fleet',
            component: () => import('@/views/analysis/Fleet.vue'),
          },

          {
            path: 'customer/:customerId',
            name: 'customer',
            component: () => import('@/views/analysis/Customer.vue'),
          },
          {
            path: 'system/:systemId',
            name: 'system',
            component: () => import('@/views/analysis/System.vue'),
          },
          {
            path: 'groups/:groupsId',
            name: 'groups',
            component: () => import('@/views/analysis/Path.vue'),
          },
          {
            path: 'group/:groupId',
            name: 'group',
            component: () => import('@/views/analysis/Group.vue'),
            meta: { layout: 'Leaf' },
          },
          {
            path: 'string/:stringId',
            name: 'string',
            component: () => import('@/views/analysis/String.vue'),
            meta: { layout: 'Leaf' },
          },
          {
            path: 'pbu/:stringId/:pbuId',
            name: 'pbu',
            component: () => import('@/views/analysis/Pbu.vue'),
            meta: { layout: 'Leaf' },
          },
        ],
      },
      {
        path: '/intelligence',
        name: 'intelligence',
        meta: { breadcrumb: 'Cycle Analytics' },
        component: IntelligenceLayout,
        children: [
          {
            path: '',
            name: 'cycleSystems',
            component: () => import('@/views/intelligence/Systems.vue'),
          },
          {
            path: 'system/:systemId',
            name: 'cycleSystem',
            component: () => import('@/views/intelligence/System.vue'),
          },
          {
            path: 'detail/:systemId/:cycleId',
            name: 'cycleDetail',
            component: () => import('@/views/intelligence/Cycle.vue'),
          },
        ],
      },
      {
        path: '/real-time',
        name: 'realTime',
        component: RealTimeLayout,
      },
      {
        path: '/test',
        name: 'timeline-test',
        component: () => import('@/views/test/index.vue'),
      },
      {
        path: '/:pathMatch(.*)*',
        name: 'NotFound',
        component: NotFoundView,
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

export default router
