export const formatValue = (apiNumber: number) => {
  // Ensure the number is valid
  if (isNaN(apiNumber)) return apiNumber

  // Convert to string and split into integer and decimal parts
  const [integerPart, decimalPart] = apiNumber.toString().split('.')

  // Add thousands separator if integer part > 999
  const formattedInteger =
    integerPart.length > 3 ? integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : integerPart

  // Recombine the formatted integer and original decimal part (if any)
  return decimalPart !== undefined ? `${formattedInteger}.${decimalPart}` : formattedInteger
}
