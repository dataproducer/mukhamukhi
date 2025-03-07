import { createRouter, createWebHistory } from 'vue-router'

import NotFoundView from '@/views/NotFoundView.vue'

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
    ],
  },
]

// {
//             path: ':customerId/:systemId/:inverterId/:blockId',
//             name: 'block',
//             component: () => import('@/views/analysis/BlockParentView.vue'),
//             children: [
//               {
//                 path: '',
//                 name: 'block-child',
//                 component: () => import('@/views/analysis/BlockView.vue'),
//               },
//               {
//                 path: ':cubeId',
//                 name: 'cube',
//                 component: () => import('@/views/analysis/CubeView.vue'),
//               },
//               {
//                 path: ':cubeId/:stringId',
//                 name: 'string',
//                 component: () => import('@/views/analysis/StringView.vue'),
//               },
//               {
//                 path: ':cubeId/:stringId/:pbuId',
//                 name: 'pbu',
//                 component: () => import('@/views/analysis/PbuView.vue'),
//               },
//             ],

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

export default router
