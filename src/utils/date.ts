export const formatBucketDateTime = (bucket: string): { date: string; time: string } => {
  const dateObj = new Date(bucket)

  const month = dateObj.getUTCMonth() + 1 // Months are 0-based
  const day = dateObj.getUTCDate()
  const hours = dateObj.getUTCHours()
  const minutes = dateObj.getUTCMinutes()

  const amPm = hours >= 12 ? 'PM' : 'AM'
  const formattedHours = hours % 12 || 12 // Convert 24-hour to 12-hour format

  return {
    date: `${month}/${day}`,
    time: `${formattedHours}:${minutes.toString().padStart(2, '0')}${amPm}`,
  }
}
