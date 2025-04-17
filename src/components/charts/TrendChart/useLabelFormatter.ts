import { useDateRange } from '@/features/date-range'

export const useLabelFormatter = () => {
  const dateRange = useDateRange()
  return (val: number, full?: boolean) => {
    const date = new Date(val)
    const timeBucket = dateRange.timeBucket.value

    // if (['minute', 'hourly'].includes(timeBucket)) {
    //   const hh = date.getUTCHours().toString().padStart(2, '0')
    //   const nn = timeBucket === 'hourly' ? '00' : date.getUTCMinutes().toString().padStart(2, '0')
    //   const midnight = hh === '00' && nn === '00'

    //   const dd = date.getUTCDate().toString().padStart(2, '0')
    //   const mm = (date.getUTCMonth() + 1).toString().padStart(2, '0')
    //   const yy = date.getUTCFullYear().toString().slice(-2)
    //   return full || midnight ? `${mm}/${dd}/${yy} ${hh}:${nn}` : `${hh}:${nn}`
    // } else {
    //   const mm = (date.getUTCMonth() + 1).toString().padStart(2, '0')
    //   const dd = date.getUTCDate().toString().padStart(2, '0')
    //   const yy = date.getUTCFullYear().toString().slice(-2)
    //   return `${mm}/${dd}/${yy}`
    // }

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
