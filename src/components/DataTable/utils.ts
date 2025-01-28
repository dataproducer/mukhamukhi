export const searchByValue = (
  data: { [key: string]: string | number }[],
  value: string | number,
  keysToSearch?: string[],
  locale: string = 'en',
) => {
  const lowerCaseValue = typeof value === 'string' ? value.toLowerCase() : value.toString()
  const keys = keysToSearch || Object.keys(data[0])

  return data.filter((item) =>
    keys.some((key) => {
      const val = item[key]
      if (typeof val === 'string') {
        // Normalize both strings for locale comparison
        const normalizedVal = val.toLocaleLowerCase(locale)
        const normalizedSearchVal = lowerCaseValue.toLocaleLowerCase(locale)

        // Use localeCompare to ensure locale-sensitive comparison
        return (
          normalizedVal.includes(normalizedSearchVal) ||
          normalizedVal.localeCompare(normalizedSearchVal, locale, { sensitivity: 'base' }) === 0
        )
      }

      if (typeof val === 'number' && typeof value === 'number') {
        return val.toString().includes(lowerCaseValue)
      }

      return false
    }),
  )
}
