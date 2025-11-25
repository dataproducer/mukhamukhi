export const formatHoursToTime = (hours: number | null | undefined) => {
  if (hours === null || hours === undefined) return '--'
  const totalSeconds = Math.round(hours * 3600)
  const hoursPart = Math.floor(totalSeconds / 3600)
  const minutesPart = Math.floor((totalSeconds % 3600) / 60)
  const secondsPart = totalSeconds % 60

  const pad = (value: number) => value.toString().padStart(2, '0')

  return `${pad(hoursPart)}:${pad(minutesPart)}:${pad(secondsPart)}`
}
