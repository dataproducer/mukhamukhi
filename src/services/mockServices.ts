/**
 * Simulates network latency for API calls
 * @param minDelay Minimum delay in milliseconds (default: 200)
 * @param maxDelay Maximum delay in milliseconds (default: 800)
 * @returns Promise that resolves after a random delay
 */
function simulateLatency(minDelay: number = 200, maxDelay: number = 800): Promise<void> {
  const delay = Math.floor(Math.random() * (maxDelay - minDelay + 1)) + minDelay
  return new Promise((resolve) => setTimeout(resolve, delay))
}

/**
 * Mock Service A: Returns 1 hour of data by minute
 * Generates 60 data points (one per minute) with values ranging from 0 to 100
 * Simulates API call with network latency
 * @returns Promise resolving to array of objects with timestamp and value
 */
export async function getHourlyDataByMinute(): Promise<Array<{ timestamp: Date; value: number }>> {
  // Simulate network latency
  await simulateLatency()

  const data: Array<{ timestamp: Date; value: number }> = []
  const startTime = new Date()

  // Generate 60 data points (one per minute for 1 hour)
  for (let i = 0; i < 60; i++) {
    const timestamp = new Date(startTime)
    timestamp.setMinutes(timestamp.getMinutes() - (60 - i)) // Start from 1 hour ago

    // Generate random value between 0 and 100
    const value = Math.random() * 100

    data.push({
      timestamp,
      value: Math.round(value * 100) / 100, // Round to 2 decimal places
    })
  }

  return data
}

/**
 * Mock Service B: Returns a single value
 * Returns one random value in the range of 0 to 100
 * Simulates API call with network latency
 * @returns Promise resolving to a single number value
 */
export async function getSingleValue(): Promise<number> {
  // Simulate network latency
  await simulateLatency()

  const value = Math.random() * 100
  return Math.round(value * 100) / 100 // Round to 2 decimal places
}
