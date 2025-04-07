import api from '../api'

import type {
  // SocTrendResponse,
  // TemperatureTrendResponse,
  // PowerTrendResponse,
  // DurationTrendResponse,
  // DischargeTrendResponse,
  // TrendResponse,
  // SelectTrend,
  TrendItem,
  AxisData,
  //  Trends,
} from '../types'

type FetchMadatoryParams = {
  in_start_date: string
  in_end_date: string
  in_time_bucket?: 'hourly' | 'daily' | 'weekly'
}

type FetchExclusiveParam =
  | { in_customer_id: number }
  | { in_system_id: number }
  | { in_group_id: number }
  | { in_string_id: number }
  | { in_pbu_position: number }
  | object

type FetchParams = FetchMadatoryParams & FetchExclusiveParam

export const fetchTrend = async <T>(endpoint: string, params: FetchParams): Promise<T[]> => {
  const response = await api.get<T[]>(`/rpc/${endpoint}`, { params })
  return response.data
}

export const mapForChart = (name: string, data: TrendItem[]) => {
  const sortedData = [...data].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  )
  const parsed = {
    ...sortedData.reduce(
      (acc, item) => {
        const date = item.date
        if (item.avg !== undefined && item.avg !== null) acc.avg.push({ x: date, y: item.avg })
        if (item.min !== undefined && item.min !== null) acc.min.push({ x: date, y: item.min })
        if (item.max !== undefined && item.max !== null) acc.max.push({ x: date, y: item.max })
        if (item.count !== undefined && item.count !== null)
          acc.count.push({ x: date, y: item.count })
        if (item.total !== undefined && item.total !== null)
          acc.total.push({ x: date, y: item.total })
        return acc
      },
      {
        avg: [] as AxisData[],
        min: [] as AxisData[],
        max: [] as AxisData[],
        count: [] as AxisData[],
        total: [] as AxisData[],
      },
    ),
  }

  return {
    name,
    series: [
      {
        name: 'max',
        data: parsed.max,
      },
      {
        name: 'avg',
        data: parsed.avg,
      },
      {
        name: 'min',
        data: parsed.min,
      },
      {
        name: 'count',
        data: parsed.count,
      },
      {
        name: 'total',
        data: parsed.total,
      },
    ],
  }
}
