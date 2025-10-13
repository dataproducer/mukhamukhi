export type ZoomLevel = 'decade' | 'year' | 'quarter' | 'month' | 'week' | 'day' | 'hour' | 'minute'

export interface TimelineState {
  focusDate: Date
  zoomLevel: ZoomLevel
  selectionStart: Date
  selectionEnd: Date
  viewportStart: Date
  viewportEnd: Date
}

export const ZOOM_LEVELS: ZoomLevel[] = [
  'decade',
  'year',
  'quarter',
  'month',
  'week',
  'day',
  'hour',
  'minute',
]

export const ZOOM_RANGES: Record<ZoomLevel, number> = {
  decade: 10 * 365 * 24 * 60 * 60 * 1000,
  year: 365 * 24 * 60 * 60 * 1000,
  quarter: 90 * 24 * 60 * 60 * 1000,
  month: 30 * 24 * 60 * 60 * 1000,
  week: 7 * 24 * 60 * 60 * 1000,
  day: 24 * 60 * 60 * 1000,
  hour: 60 * 60 * 1000,
  minute: 60 * 1000,
}

// Selection duration limits
export const MAX_SELECTION_MS = 365 * 24 * 60 * 60 * 1000 // 1 year
export const MIN_SELECTION_MS = 60 * 60 * 1000 // 1 hour

// Handle snap zone width in pixels
export const SNAP_ZONE_WIDTH = 25
