import type { TrendMetricFields, TrendGroupData, TrendDataPoint, BaseTrendResponse } from './types'
import api from '../api'

export const trendMetrics = {
  temp: ['avg_temp', 'min_temp', 'max_temp'],
  soc: ['avg_soc', 'min_soc', 'max_soc'],
  dischargeDuration: ['avg'],
  dischargeRuntime: ['total'],
  energyDischarged: ['total'],
  voltage: ['sum_voltage'],
  current: ['avg_current'],
  power: ['sum_power'],
}

export const normalizeMetrics = (metrics: Record<string, unknown>) => {
  const ret: Record<string, string | number> = {}
  for (const key in metrics) {
    const normalizedKey = key
      .replace(/^avg_.*/, 'avg')
      .replace(/^min_.*/, 'min')
      .replace(/^max_.*/, 'max')
      .replace(/^total_.*/, 'total')
      .replace(/^count_.*/, 'count')

    const value = metrics[key]
    if (typeof value === 'string' || typeof value === 'number') {
      ret[normalizedKey] = value
    }
  }
  return ret
}
export function mapGenericTrend<
  T extends Partial<TrendMetricFields>,
  ID extends string,
  NAME extends string,
>(
  simple: (BaseTrendResponse & T)[],
  detailed: (BaseTrendResponse & T & Record<ID, number> & Record<NAME, string>)[],
  idField: ID,
  nameField: NAME,
): TrendGroupData[] {
  const sort = <X extends { bucket: string }>(data: X[]) =>
    [...data].sort((a, b) => new Date(a.bucket).getTime() - new Date(b.bucket).getTime())

  const indexed: Record<number, { groupName: string; groupId: number; values: TrendDataPoint[] }> =
    {}
  const parsed: TrendGroupData[] = []

  indexed[0] = { groupName: 'All', groupId: 0, values: [] }
  parsed.push(indexed[0])

  const cleanMetrics = (metrics: Record<string, unknown>): Record<string, number | null> => {
    const result: Record<string, number | null> = {}
    for (const [key, value] of Object.entries(metrics)) {
      const num = typeof value === 'number' ? value : Number(value)
      result[key] = isNaN(num) ? null : num
    }
    return result
  }

  for (const item of sort(simple)) {
    const { bucket, ...metrics } = item
    indexed[0].values.push({
      date: new Date(bucket).toISOString(),
      ...cleanMetrics(metrics),
    })
  }

  for (const item of sort(detailed)) {
    const id = item[idField]
    const name = item[nameField]
    if (!indexed[id]) {
      indexed[id] = {
        groupName: name,
        groupId: id,
        values: [],
      }
      parsed.push(indexed[id])
    }

    const { bucket, ...rest } = item
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { [idField]: _, [nameField]: __, ...metrics } = rest
    indexed[id].values.push({
      date: new Date(bucket).toISOString(),
      ...cleanMetrics(metrics),
    })
  }

  return parsed
}

export function createTrendFetcher<
  Metrics extends keyof TrendMetricFields,
  GID extends string,
  GNAME extends string,
  Simple extends BaseTrendResponse & Partial<Pick<TrendMetricFields, Metrics>>,
  Detailed extends Simple & Record<GID, number> & Record<GNAME, string>,
>(opts: { endpointSimple: string; endpointDetailed: string; idField: GID; nameField: GNAME }) {
  return {
    simple: (params: Record<string, string | number>) =>
      api.get<Simple[]>(`/rpc/${opts.endpointSimple}`, { params }).then((r) => r.data),
    detailed: (params: Record<string, string | number>) =>
      api.get<Detailed[]>(`/rpc/${opts.endpointDetailed}`, { params }).then((r) => r.data),
    map: (simple: Simple[], detailed: Detailed[]): TrendGroupData[] =>
      mapGenericTrend<Partial<Pick<TrendMetricFields, Metrics>>, GID, GNAME>(
        simple,
        detailed,
        opts.idField,
        opts.nameField,
      ),
  }
}
