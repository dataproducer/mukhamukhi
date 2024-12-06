export const formatVariance = (value: number, period: 'day' | 'week' | 'month') => {
  return `${value}% ${value > 0 ? 'more' : 'less'} than ${period === 'day' ? 'yesterday' : `last ${period}`}`
}
