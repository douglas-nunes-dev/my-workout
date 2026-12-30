import type { WeightProgress } from '../types'

// Evolução de um exercício em %: de 20 kg para 25 kg = 25
export function getPercent(item: WeightProgress) {
  return ((item.last_weight - item.first_weight) / item.first_weight) * 100
}

// Média da evolução de vários exercícios (de um grupo muscular ou de todos)
export function getAveragePercent(items: WeightProgress[]) {
  if (items.length === 0) {
    return 0
  }
  let total = 0
  for (const item of items) {
    total += getPercent(item)
  }
  return total / items.length
}

// 25 vira "+25%"; -4.76 vira "-4,8%"; 0 vira "0%"
export function formatPercent(percent: number) {
  const rounded = Math.round(percent * 10) / 10
  const text = `${rounded.toLocaleString('pt-BR')}%`
  if (rounded > 0) {
    return `+${text}`
  }
  return text
}

// 12.5 vira "12,5 kg"
export function formatWeight(weight: number) {
  return `${weight.toLocaleString('pt-BR')} kg`
}
