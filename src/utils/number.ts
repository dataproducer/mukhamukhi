export const formatValue = (apiNumber: number | null, precision?: number) => {
  // Ensure the number is valid
  if (apiNumber === null || isNaN(apiNumber)) return apiNumber

  // Convert to string and split into integer and decimal parts
  const [integerPart, decimalPart] = (apiNumber || 0).toFixed(precision).toString().split('.')

  // Add thousands separator if integer part > 999
  const formattedInteger =
    integerPart.length > 3 ? integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : integerPart

  // Recombine the formatted integer and original decimal part (if any)
  return decimalPart !== undefined && Number(decimalPart) > 0
    ? `${formattedInteger}.${decimalPart}`
    : formattedInteger
}

export const formatEffiency = (apiNumber: number | null | undefined) => {
  // Ensure the number is valid
  if (apiNumber === undefined || apiNumber === null || isNaN(apiNumber)) return '-'

  const percentage = Math.min(apiNumber * 100, 100)

  return Number(`${percentage.toFixed(2)}`)
}
