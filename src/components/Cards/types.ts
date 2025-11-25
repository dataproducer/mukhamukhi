type CardStat = {
  label: string
  bulletClass: string
  icon?: string
  iconClass?: string
}

type CardToggle = {
  label: string
  buttonClass: string
  icon?: string
  iconClass?: string
  tooltip?: string
}

export type Card = {
  title: string
  value?: number | string | null
  unit?: string
  chart?: { component: string; series: number[]; labels?: string[]; colors?: string[] }
  stats?: CardStat[]
  toggle?: CardToggle
}
