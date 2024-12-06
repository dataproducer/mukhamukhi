export const capitalize = (word: string): string => {
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
}

export const words = (str: string): string[] => {
  return str
    .replace(/([A-Z])/g, ' $1')
    .split(/-| |_/)
    .filter(Boolean)
}

export const titleCase = (str: string): string => {
  return words(str)
    .map((word) => capitalize(word))
    .join(' ')
}

export function pascalCase(str: string): string {
  return words(str)
    .map((word) => capitalize(word))
    .join('')
}

export const containsSpecialCharacter = (str: string): boolean => {
  const regex = /[^a-zA-Z0-9]/
  return regex.test(str)
}

export const generateId = (): string =>
  `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`
