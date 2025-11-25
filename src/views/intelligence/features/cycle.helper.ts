export type Sankey = { from: string; to: string; value: number }

export const CHARGE_NODE_ID = 'Charge Energy'
export const DISCHARGED_NODE_ID = 'Discharged Energy'
export const REMAINING_NODE_ID = 'Remaining Energy'
export const UNUSED_NODE_ID = 'Unused Energy'

type CycleSankeyGroup = {
  id: string
  chargeEnergy: number | null | undefined
}

type CycleSankeySummary = {
  dischargedEnergy?: number | null
  remainingEnergy?: number | null
  unusedEnergy?: number | null
}

const sanitizeEnergy = (value: number | null | undefined) => {
  const numericValue = Number(value)
  if (!Number.isFinite(numericValue) || numericValue < 0) return null
  return numericValue
}

export const makeSankey = (groups: CycleSankeyGroup[], summary?: CycleSankeySummary): Sankey[] => {
  const links: Sankey[] = []

  groups.forEach((group) => {
    const value = sanitizeEnergy(group.chargeEnergy)
    if (value === null) return

    links.push({ from: group.id, to: CHARGE_NODE_ID, value })
  })

  if (summary) {
    const summaryLinks: Array<{ to: string; value: number | null }> = [
      { to: DISCHARGED_NODE_ID, value: sanitizeEnergy(summary.dischargedEnergy) },
      { to: REMAINING_NODE_ID, value: sanitizeEnergy(summary.remainingEnergy) },
      { to: UNUSED_NODE_ID, value: sanitizeEnergy(summary.unusedEnergy) },
    ]

    summaryLinks.forEach(({ to, value }) => {
      if (value === null) return

      links.push({ from: CHARGE_NODE_ID, to, value })
    })
  }

  return links
}

type SankeyNodeOverride = {
  color: string
  nodeOpacity?: number
  outgoingLinkOpacity?: number
  incomingLinkOpacity?: number
  applyToIncomingLinks?: boolean
  applyToOutgoingLinks?: boolean
}

export const makeNodeOverrides = (sourceNodeNames: string[], sourceColor: string) => {
  const overrides: Record<string, SankeyNodeOverride> = {}

  const sourceOverride: SankeyNodeOverride = {
    color: sourceColor,
    nodeOpacity: 1,
    outgoingLinkOpacity: 0.3,
    applyToIncomingLinks: false,
  }

  Array.from(new Set(sourceNodeNames.filter(Boolean))).forEach((name) => {
    overrides[name] = sourceOverride
  })

  overrides[CHARGE_NODE_ID] = {
    color: '#7ACC00',
    nodeOpacity: 1,
    applyToIncomingLinks: false,
    applyToOutgoingLinks: true,
    outgoingLinkOpacity: 0.5,
  }

  overrides[DISCHARGED_NODE_ID] = {
    color: '#009A44',
    nodeOpacity: 1,
    incomingLinkOpacity: 0.2,
  }

  overrides[REMAINING_NODE_ID] = {
    color: '#CDDE00',
    nodeOpacity: 1,
    incomingLinkOpacity: 0.2,
  }

  overrides[UNUSED_NODE_ID] = {
    color: '#A7A7A7',
    nodeOpacity: 1,
    incomingLinkOpacity: 0.2,
  }

  return overrides
}
