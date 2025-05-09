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
  TrendItemKey,
  AxisData,
  FetchParams,
  //  Trends,
} from '../types'
import { trendItemKeys } from '../types'

export const fetchTrend = async <T>(endpoint: string, params: FetchParams): Promise<T[]> => {
  const response = await api.get<T[]>(`/rpc/${endpoint}`, { params })
  return response.data
}

export const mapForChart = (name: string, data: TrendItem[], metrics?: string[]) => {
  const sortedData = [...data].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  )

  /**
   * Transforms sorted data into a structure suitable for trend visualization.
   *
   * @remarks
   * This function processes each item in the sortedData array and maps the specified keys
   * to their corresponding values, organizing them into a format where each key
   * contains an array of x-y coordinates for plotting.
   *
   * @returns {Record<string, AxisData[]>} An object where each key corresponds to a trend item
   * and contains an array of point data (x: date, y: value) for that trend
   *
   * @note The trendItemKeys forEach loop iterates over each specified key and checks if the current item
   * has a valid value for that key or if the key is included in the metrics array. If so, it adds
   * the date-value pair to the accumulator object.
   */
  const parsed = {
    ...sortedData.reduce(
      (acc, item) => {
        const date = item.date

        trendItemKeys.forEach((key) => {
          if (metrics && !metrics.includes(key)) return
          if (item[key] === undefined) return

          if ((item[key] !== undefined && item[key] !== null) || metrics?.includes(key)) {
            if (!acc[key]) acc[key] = []
            const value = item[key] !== undefined ? item[key] : null
            acc[key].push({ x: date, y: value })
          }
        })
        return acc
      },
      {} as Record<string, AxisData[]>,
    ),
  }

  return {
    name,
    series: Object.keys(parsed).map((key) => ({
      name: key,
      data: parsed[key as TrendItemKey],
    })),
  }
}
