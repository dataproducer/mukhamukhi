import api from './api'
import { useFleetList, type FleetList } from './fleet/useFleetList'
import { useFleetSummary, type FleetSummary } from './fleet/useFleetSummary'
import { useFleetTrends } from './fleet/useFleetTrends'

import { useCustomerSummary, type CustomerSummary } from './customer/useCustomerSummary'
import { useCustomerTrends } from './customer/useCustomerTrend'
import { useCustomerPlot } from './customer/useCustomerPlot'
import { useSystemsList, type SystemsList } from './system/useSystemsList'
import { useSystemTrends } from './system/useSystemTrend'
import { useSystemSummary, type SystemSummary } from './system/useSystemSummary'
import { useSystemPlot } from './system/useSystemPlot'
import { useGroupList, type GroupList } from './group/useGroupList'
import { useGroupMeta, type GroupMeta } from './group/useGroupMeta'
import { useGroupSummary, type GroupSummary } from './group/useGroupSummary'
import { useGroupTrend } from './group/useGroupTrend'
import { useGroupPlot } from './group/useGroupPlot'
import { useStringList, type StringListItem } from './string/useStringList'
import { useStringSummary, type StringSummary } from './string/useStringSummary'
import { useStringTrends } from './string/useStringTrend'
import { useStringDetailedTrends } from './string/useStringDetailedTrends'
import { usePbuList, type PbuListItem } from './pbu/usePbuList'
import { usePbuSummary, type PbuSummary } from './pbu/usePbuSummary'
import { usePbuTrends } from './pbu/usePbuTrend'
import { useFetchBreadcrumbs, type BreadcrumbLevel } from './breadcrumbs/useFetchBreadcrumbs'

import { trendMetrics } from './trends/utils'

export {
  api,
  useFleetList,
  useFleetSummary,
  useFleetTrends,
  useCustomerSummary,
  useCustomerTrends,
  useCustomerPlot,
  useSystemsList,
  useSystemTrends,
  useSystemSummary,
  useSystemPlot,
  useGroupList,
  useGroupMeta,
  useGroupSummary,
  useGroupTrend,
  useGroupPlot,
  useStringList,
  useStringSummary,
  useStringTrends,
  useStringDetailedTrends,
  usePbuList,
  usePbuSummary,
  usePbuTrends,
  useFetchBreadcrumbs,
  trendMetrics,
}
export type {
  FleetList,
  FleetSummary,
  CustomerSummary,
  SystemsList,
  SystemSummary,
  GroupList,
  GroupMeta,
  GroupSummary,
  StringListItem,
  StringSummary,
  PbuListItem,
  PbuSummary,
  BreadcrumbLevel,
}
