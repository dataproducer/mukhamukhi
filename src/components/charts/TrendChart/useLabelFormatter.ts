import { useDateInterval } from '@/features/date-interval/useDateInterval'

export const useLabelFormatter = () => {
  const dateInterval = useDateInterval()
  return (val: number, full?: boolean) => {
    const date = new Date(val)
    const timeBucket = dateInterval.bucket.value

    if (['minute', 'hourly'].includes(timeBucket)) {
      const hh = date.getHours().toString().padStart(2, '0')
      const nn = timeBucket === 'hourly' ? '00' : date.getMinutes().toString().padStart(2, '0')
      const midnight = hh === '00' && nn === '00'

      const dd = date.getDate().toString().padStart(2, '0')
      const mm = (date.getMonth() + 1).toString().padStart(2, '0')
      const yy = date.getFullYear().toString().slice(-2)

      return full || midnight ? `${mm}/${dd}/${yy} ${hh}:${nn}` : `${hh}:${nn}`
    } else {
      const mm = (date.getMonth() + 1).toString().padStart(2, '0')
      const dd = date.getDate().toString().padStart(2, '0')
      const yy = date.getFullYear().toString().slice(-2)

      return `${mm}/${dd}/${yy}`
    }
  }
}
