/**
 * Generates a dataset with plateaus and step changes for chart performance testing
 * Similar to temperature data with stable periods and sharp transitions
 * @param numPoints - Number of data points (default: 4320 for 3 days by minute)
 * @param numTraces - Number of traces/series (default: 10)
 * @param minValue - Minimum value (default: 0)
 * @param maxValue - Maximum value (default: 100)
 * @param plateauNoise - Maximum noise variation within plateaus (default: 0.3)
 * @param maxSpread - Maximum spread between traces (default: 8) - separates traces while keeping similar behavior
 * @returns Array of trace objects with name and data points
 */
export function generateChartData(
  numPoints: number = 4320,
  numTraces: number = 10,
  minValue: number = 0,
  maxValue: number = 100,
  plateauNoise: number = 0.3,
  maxSpread: number = 2,
) {
  const traces: Array<{ name: string; data: Array<{ x: Date; y: number }> }> = []
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - 3) // Start 3 days ago

  // Define plateau levels (similar to the image: 6-7, 13-14, 19-21, 3-4, 9-10)
  // Scale to 0-100 range: approximately 30, 65, 95, 15, 45
  const plateauLevels = [
    minValue + (maxValue - minValue) * 0.15, // ~15% - lower plateau
    minValue + (maxValue - minValue) * 0.3, // ~30% - low-mid plateau
    minValue + (maxValue - minValue) * 0.45, // ~45% - mid plateau
    minValue + (maxValue - minValue) * 0.65, // ~65% - mid-high plateau
    minValue + (maxValue - minValue) * 0.85, // ~85% - high plateau
  ]

  // Generate unique plateau sequences for each trace
  // Each trace will have different timing and plateau levels, creating different shapes
  type TracePlateauInfo = {
    numPlateaus: number
    plateauSequence: number[]
    plateauTimings: number[] // Points at which to step
  }

  const tracePlateauInfos: TracePlateauInfo[] = []

  for (let traceIndex = 0; traceIndex < numTraces; traceIndex++) {
    // Each trace has a different number of plateaus (4-7)
    const numPlateaus = 4 + Math.floor(Math.random() * 4)
    const pointsPerPlateau = Math.floor(numPoints / numPlateaus)

    // Generate unique plateau sequence for this trace
    const plateauSequence: number[] = []
    let currentPlateauIndex = Math.floor(Math.random() * plateauLevels.length)

    for (let i = 0; i < numPlateaus; i++) {
      // Change to a different plateau level
      if (Math.random() < 0.7 && i > 0) {
        const availableLevels = plateauLevels
          .map((_, idx) => idx)
          .filter((idx) => idx !== currentPlateauIndex)
        currentPlateauIndex = availableLevels[Math.floor(Math.random() * availableLevels.length)]
      }
      plateauSequence.push(currentPlateauIndex)
    }

    // Generate timing for plateau changes (with some randomness)
    const plateauTimings: number[] = []
    for (let i = 0; i < numPlateaus; i++) {
      const baseTiming = i * pointsPerPlateau
      // Add some randomness to timing (±10% of plateau duration)
      const timingVariation = (Math.random() - 0.5) * pointsPerPlateau * 0.2
      plateauTimings.push(
        Math.max(0, Math.min(numPoints - 1, Math.floor(baseTiming + timingVariation))),
      )
    }
    // Sort timings to ensure they're in order
    plateauTimings.sort((a, b) => a - b)

    tracePlateauInfos.push({
      numPlateaus,
      plateauSequence,
      plateauTimings,
    })
  }

  // Initialize all traces with offsets distributed across the spread range
  const traceOffsets: number[] = []
  for (let traceIndex = 0; traceIndex < numTraces; traceIndex++) {
    // Distribute offsets evenly across the spread range
    const normalizedPosition = traceIndex / (numTraces - 1 || 1) // 0 to 1
    const offset = (normalizedPosition - 0.5) * maxSpread * 2 // Spread across full range
    traceOffsets.push(offset)
  }

  // Initialize data arrays for all traces
  const tracesData: Array<Array<{ x: Date; y: number }>> = Array(numTraces)
    .fill(null)
    .map(() => [])

  // Track current plateau for each trace
  const traceCurrentPlateau: number[] = Array(numTraces).fill(0)
  const traceCurrentPlateauLevels: number[] = tracePlateauInfos.map(
    (info) => plateauLevels[info.plateauSequence[0]],
  )

  // Generate all traces point by point together
  for (let pointIndex = 0; pointIndex < numPoints; pointIndex++) {
    // Create timestamp (by minute)
    const timestamp = new Date(startDate)
    timestamp.setMinutes(timestamp.getMinutes() + pointIndex)

    // Check each trace individually for plateau transitions
    for (let traceIndex = 0; traceIndex < numTraces; traceIndex++) {
      const info = tracePlateauInfos[traceIndex]

      // Check if this trace should step to next plateau
      if (
        traceCurrentPlateau[traceIndex] < info.numPlateaus - 1 &&
        pointIndex >= info.plateauTimings[traceCurrentPlateau[traceIndex] + 1]
      ) {
        traceCurrentPlateau[traceIndex]++
        const newPlateauIndex = info.plateauSequence[traceCurrentPlateau[traceIndex]]
        traceCurrentPlateauLevels[traceIndex] = plateauLevels[newPlateauIndex]
      }

      // Base value is the current plateau level plus a small trace-specific offset
      const baseValue = traceCurrentPlateauLevels[traceIndex] + traceOffsets[traceIndex]

      // Add small random noise within the plateau (±plateauNoise) for jittery appearance
      const noise = (Math.random() - 0.5) * 2 * plateauNoise

      // Calculate final value
      let newValue = baseValue + noise

      // Clamp to bounds
      newValue = Math.max(minValue, Math.min(maxValue, newValue))

      // Add to trace data
      tracesData[traceIndex].push({
        x: timestamp,
        y: Math.round(newValue * 100) / 100, // Round to 2 decimal places
      })
    }
  }

  // Create trace objects
  for (let traceIndex = 0; traceIndex < numTraces; traceIndex++) {
    traces.push({
      name: `Trace ${traceIndex + 1}`,
      data: tracesData[traceIndex],
    })
  }

  return traces
}

/**
 * Generates data in ApexCharts format
 */
export function generateApexChartData(
  numPoints: number = 4320,
  numTraces: number = 10,
  minValue: number = 0,
  maxValue: number = 100,
  plateauNoise: number = 0.3,
  maxSpread: number = 2,
) {
  const traces = generateChartData(
    numPoints,
    numTraces,
    minValue,
    maxValue,
    plateauNoise,
    maxSpread,
  )

  return traces.map((trace) => ({
    name: trace.name,
    data: trace.data.map((point) => [point.x.getTime(), point.y]),
  }))
}

/**
 * Generates data in Plotly format
 */
export function generatePlotlyChartData(
  numPoints: number = 4320,
  numTraces: number = 10,
  minValue: number = 0,
  maxValue: number = 100,
  plateauNoise: number = 0.3,
  maxSpread: number = 2,
) {
  const traces = generateChartData(
    numPoints,
    numTraces,
    minValue,
    maxValue,
    plateauNoise,
    maxSpread,
  )

  return traces.map((trace) => ({
    x: trace.data.map((point) => point.x),
    y: trace.data.map((point) => point.y),
    type: 'scatter',
    mode: 'lines',
    name: trace.name,
  }))
}
