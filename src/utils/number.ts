export const formatValue = (apiNumber: number | null | undefined, precision?: number) => {
  // Ensure the number is valid
  if (apiNumber === null || apiNumber === undefined || isNaN(apiNumber)) return apiNumber

  // Convert to string and split into integer and decimal parts
  const [integerPart, decimalPart] = (Number(apiNumber) || 0)
    .toFixed(precision)
    .toString()
    .split('.')

  // Add thousands separator if integer part > 999
  const formattedInteger =
    integerPart.length > 3 ? integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : integerPart

  // Recombine the formatted integer and original decimal part (if any)
  return decimalPart !== undefined && Number(decimalPart) > 0
    ? `${formattedInteger}.${decimalPart}`
    : formattedInteger
}
