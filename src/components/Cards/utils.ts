export const formatVariance = (value: number, period: 'day' | 'week' | 'month') => {
  return `${value}% ${value > 0 ? 'more' : 'less'} than ${period === 'day' ? 'yesterday' : `last ${period}`}`
}

export const makeLabel = (
  value: number | string | undefined,
  label: string,
  isLoading: boolean,
  format?: (value: number | string | undefined) => string | number,
) => {
  if (isLoading) return label
  if (value === null || value === undefined) return ''
  const _value = format ? format(value) : value
  return `${_value} ${label}`
}
