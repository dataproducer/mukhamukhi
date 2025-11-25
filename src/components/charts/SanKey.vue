<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import Plotly from 'plotly.js-dist'
import type { Data, SankeyData } from 'plotly.js'
import { useDarkMode } from '@/composables/useDarkMode'

type SankeyNode = { id: string; title: string }
type SankeyLink = { from: string; to: string; value: number }

type ColorOverride = {
  color: string
  nodeOpacity?: number
  linkOpacity?: number
  incomingLinkOpacity?: number
  outgoingLinkOpacity?: number
  applyToIncomingLinks?: boolean
  applyToOutgoingLinks?: boolean
}

interface Props {
  nodes: SankeyNode[]
  links: SankeyLink[]
  height?: number
  colors?: string[]
  nodePadding?: number
  nodeWidth?: number
  nodeBorderWidth?: number
  valueFormatter?: (value: number) => string
  nodeColorOverrides?: Record<string, ColorOverride>
}

const defaultColors = ['#0EB259', '#74D67F', '#B3E9BE', '#0A915C', '#F4E19A', '#D9DADD', '#CAD2E1']
const fallbackFormatter = (value: number) =>
  Number.isFinite(value)
    ? Number(value).toLocaleString(undefined, { maximumFractionDigits: 1 })
    : '—'

const props = defineProps<Props>()

const { isDark } = useDarkMode()
const containerRef = ref<HTMLDivElement | null>(null)
let resizeObserver: ResizeObserver | null = null

const resolvedHeight = computed(() => props.height ?? 430)
const resolvedColors = computed(() => (props.colors?.length ? props.colors : defaultColors))
const resolvedNodePadding = computed(() => props.nodePadding ?? 24)
const resolvedNodeWidth = computed(() => props.nodeWidth ?? 10)
const resolvedNodeBorderWidth = computed(() => props.nodeBorderWidth ?? 0)

const formatValue = (value: number) =>
  props.valueFormatter ? props.valueFormatter(value) : fallbackFormatter(value)

const toRgba = (hex: string, alpha: number) => {
  if (!hex || typeof hex !== 'string') return hex
  const normalized = hex.replace('#', '')
  if (![3, 6].includes(normalized.length)) return hex
  const full =
    normalized.length === 3
      ? normalized
        .split('')
        .map((char) => char + char)
        .join('')
      : normalized
  const r = parseInt(full.substring(0, 2), 16)
  const g = parseInt(full.substring(2, 4), 16)
  const b = parseInt(full.substring(4, 6), 16)
  const clampedAlpha = Math.min(Math.max(alpha, 0), 1)
  return `rgba(${r}, ${g}, ${b}, ${clampedAlpha})`
}

const plotPayload = computed(() => {
  const palette = resolvedColors.value
  const nodes = Array.isArray(props.nodes) ? props.nodes : []
  const nodeLabels = nodes.map((node) => node.title || node.id)

  const nodeBaseColors = nodes.map((node, idx) => {
    const override = props.nodeColorOverrides?.[node.id]
    return override?.color || palette[idx % palette.length]
  })

  const nodeColors = nodes.map((node, idx) => {
    const override = props.nodeColorOverrides?.[node.id]
    const baseColor = nodeBaseColors[idx]
    if (override?.nodeOpacity !== undefined) {
      return toRgba(baseColor, override.nodeOpacity)
    }
    return baseColor
  })

  const idToIndex = new Map(nodes.map((node, idx) => [node.id, idx]))
  const validLinks = (Array.isArray(props.links) ? props.links : [])
    .map((link) => {
      const sourceIndex = idToIndex.get(link.from)
      const targetIndex = idToIndex.get(link.to)
      if (sourceIndex === undefined || targetIndex === undefined) return null
      if (typeof link.value !== 'number' || !Number.isFinite(link.value)) return null
      return { sourceIndex, targetIndex, value: link.value }
    })
    .filter(Boolean) as Array<{ sourceIndex: number; targetIndex: number; value: number }>

  const getLinkColorFromNode = (nodeIndex: number, direction: 'incoming' | 'outgoing') => {
    const node = nodes[nodeIndex]
    if (!node) return null
    const override = props.nodeColorOverrides?.[node.id]
    if (!override) return null

    const shouldApply =
      direction === 'incoming'
        ? override.applyToIncomingLinks ?? true
        : override.applyToOutgoingLinks ?? true
    if (!shouldApply) return null

    const baseColor = override.color || nodeBaseColors[nodeIndex]
    const explicitOpacity =
      direction === 'incoming'
        ? override.incomingLinkOpacity ?? override.linkOpacity
        : override.outgoingLinkOpacity ?? override.linkOpacity

    if (explicitOpacity !== undefined) {
      return toRgba(baseColor, explicitOpacity)
    }
    return baseColor
  }

  const linkColors = validLinks.map((link) => {
    const incomingColor = getLinkColorFromNode(link.targetIndex, 'incoming')
    if (incomingColor) return incomingColor

    const outgoingColor = getLinkColorFromNode(link.sourceIndex, 'outgoing')
    if (outgoingColor) return outgoingColor

    return nodeBaseColors[link.sourceIndex]
  })

  const formattedValues = validLinks.map((link) => formatValue(link.value))

  return {
    nodeLabels,
    nodeColors,
    linkSources: validLinks.map((link) => link.sourceIndex),
    linkTargets: validLinks.map((link) => link.targetIndex),
    linkValues: validLinks.map((link) => link.value),
    linkColors,
    formattedValues,
  }
})

const renderPlotly = async () => {
  await nextTick()
  const el = containerRef.value
  if (!el) return

  const payload = plotPayload.value
  const sankeyData: Partial<SankeyData> = {
    type: 'sankey',
    arrangement: 'snap',
    orientation: 'h',
    node: {
      pad: resolvedNodePadding.value,
      thickness: resolvedNodeWidth.value,
      label: payload.nodeLabels,
      color: payload.nodeColors,
      line: { color: isDark.value ? '#1f2937' : '#ffffff', width: resolvedNodeBorderWidth.value },
      hoverinfo: 'none',
      hovertemplate: '%{customdata}<extra></extra>',
    },
    link: {
      source: payload.linkSources,
      target: payload.linkTargets,
      value: payload.linkValues,
      color: payload.linkColors,
      customdata: payload.formattedValues,
      hoverinfo: 'none',
      //hovertemplate: '%{source.label} → %{target.label}<br>%{customdata}<extra></extra>',
      hovertemplate: '<extra></extra>',
    },
  }

  const layout: Partial<Plotly.Layout> = {
    height: resolvedHeight.value,
    paper_bgcolor: 'rgba(0,0,0,0)',
    plot_bgcolor: 'rgba(0,0,0,0)',
    font: {
      color: isDark.value ? '#E2E8F0' : '#0F172A',
      size: 13,
    },
    margin: { t: 10, b: 10, l: 10, r: 10 },
  }

  Plotly.react(el, [sankeyData as Data], layout, {
    responsive: true,
    displaylogo: false,
    displayModeBar: false,
  })
}

watch(
  [
    plotPayload,
    () => isDark.value,
    () => resolvedHeight.value,
    () => resolvedNodePadding.value,
    () => resolvedNodeWidth.value,
    () => resolvedNodeBorderWidth.value,
  ],
  () => {
    renderPlotly()
  },
  { immediate: true, deep: true },
)

onMounted(() => {
  renderPlotly()
  if (containerRef.value) {
    resizeObserver = new ResizeObserver(() => {
      if (containerRef.value) {
        Plotly.Plots.resize(containerRef.value as unknown as Plotly.PlotlyHTMLElement)
      }
    })
    resizeObserver.observe(containerRef.value)
  }
})

onBeforeUnmount(() => {
  if (resizeObserver && containerRef.value) {
    resizeObserver.unobserve(containerRef.value)
    resizeObserver.disconnect()
    resizeObserver = null
  }

  if (containerRef.value) {
    Plotly.purge(containerRef.value)
  }
})
</script>

<template>
  <div ref="containerRef" class="h-full w-full" />
</template>
