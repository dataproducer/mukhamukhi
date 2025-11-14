import dayjs from '@/lib/dayjs'

const formatApiDate = (date: Date) => {
  const userTz = Intl.DateTimeFormat().resolvedOptions().timeZone

  const out = dayjs(date).tz(userTz).format('YYYY-MM-DDTHH:mm:ssZ')
  return out
}

export default formatApiDate
