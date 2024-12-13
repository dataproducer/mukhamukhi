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
// import AnalysisHome from '@/views/analysis/HomeView.vue'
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
      // {
      //   path: '/analysis',
      //   name: 'analysis',
      //   meta: { breadcrumb: 'Analysis Home' },
      //   component: AnalysisHome,

      //   children: [
      //     {
      //       path: ':customerId',
      //       name: 'customer',
      //       meta: { breadcrumb: 'Customer', group: 'analysis' },
      //       component: () => import('@/views/analysis/CustomerView.vue'),
      //       children: [
      //         {
      //           path: ':systemId',
      //           name: 'system',
      //           meta: { breadcrumb: 'System', group: 'analysis' },
      //           component: () => import('@/views/analysis/SystemView.vue'),
      //           children: [
      //             {
      //               path: ':inverterId',
      //               name: 'inverter',
      //               meta: { breadcrumb: 'Inverter', group: 'analysis' },
      //               component: () => import('@/views/analysis/InverterVue.vue'),
      //               children: [
      //                 {
      //                   path: ':cubeId',
      //                   name: 'cube',
      //                   meta: { breadcrumb: 'Cube', group: 'analysis' },
      //                   component: () => import('@/views/analysis/CubeView.vue'),
      //                   children: [
      //                     {
      //                       path: ':stringId',
      //                       name: 'string',
      //                       meta: { breadcrumb: 'String', group: 'analysis' },
      //                       component: () => import('@/views/analysis/StringView.vue'),
      //                     },
      //                   ],
      //                 },
      //               ],
      //             },
      //           ],
      //         },
      //       ],
      //     },
      //   ],
      // },
      {
        path: '/analysis',
        name: 'analysis',
        meta: { breadcrumb: 'Analysis Home' },
        component: AnalysisLayout,
        children: [
          {
            path: '',
            name: 'home',
            meta: { breadcrumb: 'Customer', group: 'analysis' },
            component: () => import('@/views/analysis/HomeView.vue'),
          },
          {
            path: ':customerId',
            name: 'customer',
            meta: { breadcrumb: 'Customer', group: 'analysis' },
            component: () => import('@/views/analysis/CustomerView.vue'),
          },
          {
            path: ':customerId/:systemId',
            name: 'system',
            meta: { breadcrumb: 'System', group: 'analysis' },
            component: () => import('@/views/analysis/SystemView.vue'),
          },
          {
            path: ':customerId/:systemId/:inverterId',
            name: 'inverter',
            meta: { breadcrumb: 'Inverter', group: 'analysis' },
            component: () => import('@/views/analysis/InverterView.vue'),
          },
          {
            path: ':customerId/:systemId/:inverterId/:blockId',
            name: 'block',
            meta: { breadcrumb: 'Block', group: 'analysis' },
            component: () => import('@/views/analysis/CubeView.vue'),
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
