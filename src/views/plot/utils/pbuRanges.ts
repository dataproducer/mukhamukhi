// Utility for parsing and formatting PBU ranges
export function parsePbuRanges(str: string): number[] {
  if (!str) return []
  return str.split(',').flatMap((part) => {
    const [start, end] = part.split('-').map(Number)
    if (!isNaN(start) && !isNaN(end)) {
      return Array.from({ length: end - start + 1 }, (_, i) => start + i)
    } else if (!isNaN(start)) {
      return [start]
    }
    return []
  })
}

export function formatPbuRanges(arr: number[]): string {
  if (!arr.length) return ''
  const sorted = Array.from(new Set(arr)).sort((a, b) => a - b)
  const ranges: string[] = []
  let rangeStart = sorted[0]
  let prev = sorted[0]
  for (let i = 1; i <= sorted.length; i++) {
    if (sorted[i] === prev + 1) {
      prev = sorted[i]
      continue
    }
    if (rangeStart === prev) {
      ranges.push(`${rangeStart}`)
    } else {
      ranges.push(`${rangeStart}-${prev}`)
    }
    rangeStart = sorted[i]
    prev = sorted[i]
  }
  return ranges.join(',')
}
