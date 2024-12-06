/* eslint-disable @typescript-eslint/no-explicit-any */
export function resolvePath(
  obj: Record<string, any>,
  path: string | string[],
  defaultValue?: any,
): any {
  // Normalize the path into an array
  const parts = Array.isArray(path) ? path : path.split('.')

  // Use reduce to traverse the object
  const result = parts.reduce((acc, part) => {
    if (acc && typeof acc === 'object' && part in acc) {
      return acc[part]
    }
    return undefined
  }, obj)

  // Return the found value or the default
  return result === undefined ? defaultValue : result
}

export const getNestedValue = <T extends Record<string, any>>(
  obj: T,
  path: keyof T | string,
): any => {
  return path
    .toString()
    .split('.')
    .reduce((acc, part) => acc && acc[part as keyof typeof acc], obj)
}
