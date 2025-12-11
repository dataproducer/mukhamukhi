export const formatHoursToTime = (hours: number | null | undefined) => {
  if (hours === null || hours === undefined) return '--'
  const totalSeconds = Math.round(hours * 3600)
  const hoursPart = Math.floor(totalSeconds / 3600)
  const minutesPart = Math.floor((totalSeconds % 3600) / 60)
  const secondsPart = totalSeconds % 60

  const pad = (value: number) => value.toString().padStart(2, '0')

  return `${pad(hoursPart)}:${pad(minutesPart)}:${pad(secondsPart)}`
}

export function formatTimeAgo(timestamp: number | Date, locale: string = 'en'): string {
  const target = typeof timestamp === 'number' ? timestamp : timestamp.getTime()
  if (Number.isNaN(target)) return ''

  const diffInSeconds = (target - Date.now()) / 1000
  const absSeconds = Math.abs(diffInSeconds)
  const rtfShort = new Intl.RelativeTimeFormat(locale, { numeric: 'auto', style: 'short' })
  const rtfLong = new Intl.RelativeTimeFormat(locale, { numeric: 'auto', style: 'long' })

  const units: {
    limit: number
    divisor: number
    unit: Intl.RelativeTimeFormatUnit
    formatter: 'short' | 'long'
  }[] = [
    { limit: 60, divisor: 1, unit: 'second', formatter: 'short' },
    { limit: 3600, divisor: 60, unit: 'minute', formatter: 'short' },
    { limit: 86400, divisor: 3600, unit: 'hour', formatter: 'short' },
    { limit: 2592000, divisor: 86400, unit: 'day', formatter: 'short' }, // 30 days
    { limit: 31536000, divisor: 2592000, unit: 'month', formatter: 'long' }, // 12 months
    { limit: Infinity, divisor: 31536000, unit: 'year', formatter: 'long' },
  ]

  for (const { limit, divisor, unit, formatter } of units) {
    if (absSeconds < limit) {
      const value = Math.round(diffInSeconds / divisor)
      return (formatter === 'short' ? rtfShort : rtfLong).format(value, unit)
    }
  }

  return rtfShort.format(0, 'second')
}
