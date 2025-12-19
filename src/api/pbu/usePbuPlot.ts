import { computed, type Ref } from 'vue'
import { useQuery, useQueryClient } from '@tanstack/vue-query'

import api from '../api'
import dayjs from '@/lib/dayjs'
import type { BaseTrendResponse } from '@/api/trends/types'
import { useDateInterval } from '@/features/date-interval/useDateInterval'
import formatApiDate from '../utils/formatApiDate'

export type PbuTrendKey = 'temp' | 'soc' | 'current' | 'voltage' | 'power'

const fetchDetailed = async (
  endpoint: string,
  params: {
    in_start_date: string
    in_end_date: string
    in_string_id: number
    in_pbu_position: number
    in_time_bucket: string
    tz?: string
  },
  signal?: AbortSignal,
) => {
  const response = await api.get(endpoint, { params, signal })
  return response.data
}

export const usePbuPlot = (
  stringId: Ref<number | undefined>,
  pbuPosition: Ref<number | undefined>,
  detailedMeasure: Ref<PbuTrendKey | undefined>,
  overlayMeasure: Ref<PbuTrendKey | undefined>,
) => {
  const dateInterval = useDateInterval()

  const timezone = computed(() => dayjs.tz.guess())

  const params = computed(() => ({
    in_string_id: stringId.value ?? 0,
    in_pbu_position: pbuPosition.value ?? 0,
    in_start_date: formatApiDate(dateInterval.start.value),
    in_end_date: formatApiDate(dateInterval.end.value),
    in_time_bucket: dateInterval.bucket.value,
    tz: timezone.value,
  }))

  const measureMap: Record<
    PbuTrendKey,
    { endpoint: string; detailedField: string; simpleEndpoint: string; simpleField: string }
  > = {
    temp: {
      endpoint: 'get_pbu_detailed_temperature_trend',
      detailedField: 'temperature',
      simpleEndpoint: 'get_pbu_temperature_trend',
      simpleField: 'avg_temp',
    },
    soc: {
      endpoint: 'get_pbu_detailed_soc_trend',
      detailedField: 'soc',
      simpleEndpoint: 'get_pbu_soc_trend',
      simpleField: 'avg_soc',
    },
    voltage: {
      endpoint: 'get_pbu_detailed_power_voltage_current_trend',
      detailedField: 'voltage',
      simpleEndpoint: 'get_pbu_voltage_trend',
      simpleField: 'avg_voltage',
    },
    power: {
      endpoint: 'get_pbu_detailed_power_voltage_current_trend',
      detailedField: 'power',
      simpleEndpoint: 'get_pbu_power_trend',
      simpleField: 'avg_power',
    },
    current: {
      endpoint: 'get_pbu_detailed_power_voltage_current_trend',
      detailedField: 'current',
      simpleEndpoint: 'get_pbu_current_trend',
      simpleField: 'avg_current',
    },
  }

  const detailedTrend = computed(() =>
    detailedMeasure.value ? measureMap[detailedMeasure.value] : null,
  )
  const overlayTrend = computed(() =>
    overlayMeasure.value ? measureMap[overlayMeasure.value] : null,
  )

  const simple = useQuery({
    queryKey: [
      'pbu',
      stringId,
      pbuPosition,
      'simple',
      dateInterval.start,
      dateInterval.end,
      dateInterval.bucket,
      overlayTrend,
    ],
    queryFn: ({ signal }) =>
      fetchDetailed(`rpc/${overlayTrend.value!.simpleEndpoint}`, params.value, signal),
    enabled: computed(
      () =>
        !!dateInterval.end.value &&
        !!dateInterval.start.value &&
        !!overlayTrend.value &&
        !!stringId.value &&
        !!pbuPosition.value,
    ),
    staleTime: 1000 * 60 * 5,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    select: (data: (BaseTrendResponse & Record<string, number>)[]) => {
      const field = overlayTrend.value!.simpleField
      const ret: { x: string[]; y: number[] } = { x: [], y: [] }
      for (const item of data) {
        ret.x.push(dayjs(item.bucket).format('YYYY-MM-DDTHH:mm:ss.SSSZ'))
        ret.y.push(item[field])
      }
      return ret
    },
  })

  const detailed = useQuery({
    queryKey: [
      'pbu',
      stringId,
      pbuPosition,
      'detailed',
      dateInterval.start,
      dateInterval.end,
      dateInterval.bucket,
      detailedTrend,
    ],
    queryFn: ({ signal }) => {
      return fetchDetailed(`rpc/${detailedTrend.value!.endpoint}`, params.value, signal)
    },
    enabled: computed(
      () =>
        !!dateInterval.end.value &&
        !!dateInterval.start.value &&
        !!detailedMeasure.value &&
        !!stringId.value &&
        !!pbuPosition.value &&
        !!detailedTrend.value,
    ),
    staleTime: 1000 * 60 * 5,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    select: (data: any) => {
      if (!detailedTrend.value) return []
      const groupMap = new Map<number, { x: string[]; y: number[]; name: string; id: number }>()

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      data.forEach((item: any) => {
        const pos = Number(item.sensor_location)
        if (!Number.isFinite(pos)) return
        const positionId = pos + 1
        const x = dayjs(item.bucket).format('YYYY-MM-DDTHH:mm:ss.SSSZ')
        const y = item[detailedTrend.value!.detailedField]

        if (!groupMap.has(positionId)) {
          groupMap.set(positionId, {
            x: [],
            y: [],
            name: `Sensor ${positionId}`,
            id: positionId,
          })
        }

        const group = groupMap.get(positionId)!
        group.x.push(x)
        group.y.push(y)
      })

      return Array.from(groupMap.values()).sort((a, b) => a.id - b.id)
    },
  })

  const queryClient = useQueryClient()

  const cancel = () => {
    queryClient.cancelQueries({
      queryKey: [
        'pbu',
        stringId.value,
        pbuPosition.value,
        'simple',
        dateInterval.start.value,
        dateInterval.end.value,
        dateInterval.bucket.value,
        overlayTrend.value,
      ],
    })
    queryClient.cancelQueries({
      queryKey: [
        'pbu',
        stringId.value,
        pbuPosition.value,
        'detailed',
        dateInterval.start.value,
        dateInterval.end.value,
        dateInterval.bucket.value,
        detailedTrend.value,
      ],
    })
  }

  return {
    overlay: simple.data,
    detailed: detailed.data,
    isLoading: computed(() => simple.isLoading.value || detailed.isLoading.value),
    error: computed(() => simple.error.value || detailed.error.value),
    cancelQuery: cancel,
  }
}
