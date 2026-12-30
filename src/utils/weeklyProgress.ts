import type { WeightLog, WeightProgress } from '../types'
import { toDateText } from './workoutSchedule'

// Quantidade máxima de semanas no gráfico (cabe na tela do celular)
const MAX_WEEKS = 8

// Uma barra do gráfico
export interface WeekPercent {
  week: string // segunda-feira da semana: "2027-01-04"
  percent: number // evolução média até o fim dessa semana
}

// "2027-01-06" vira a segunda-feira da mesma semana: "2027-01-04"
function getMonday(dateText: string) {
  const date = new Date(`${dateText}T12:00:00`)
  const daysSinceMonday = (date.getDay() + 6) % 7
  date.setDate(date.getDate() - daysSinceMonday)
  return toDateText(date)
}

function addDays(dateText: string, days: number) {
  const date = new Date(`${dateText}T12:00:00`)
  date.setDate(date.getDate() + days)
  return toDateText(date)
}

// Carga que valia no dia: a anotação mais recente até ele
function getWeightOnDate(item: WeightProgress, logs: WeightLog[], dateText: string) {
  let weight = item.first_weight
  let weightDate = ''
  for (const log of logs) {
    const isSameItem = log.workout_id === item.workout_id && log.exercise_id === item.exercise_id
    if (isSameItem && log.logged_on <= dateText && log.logged_on > weightDate) {
      weight = log.weight_kg
      weightDate = log.logged_on
    }
  }
  return weight
}

// Evolução média de cada semana, da primeira anotação até hoje.
// Em cada semana entram só os exercícios que já tinham carga anotada.
export function getWeeklyPercents(items: WeightProgress[], logs: WeightLog[], todayText: string) {
  const weeks: WeekPercent[] = []
  let week = getMonday(todayText)

  while (weeks.length < MAX_WEEKS) {
    const sunday = addDays(week, 6)
    const startedItems = items.filter((item) => item.first_date <= sunday)
    if (startedItems.length === 0) {
      break
    }

    let total = 0
    for (const item of startedItems) {
      const weight = getWeightOnDate(item, logs, sunday)
      total += ((weight - item.first_weight) / item.first_weight) * 100
    }
    // unshift = coloca no começo, porque andamos da semana atual para trás
    weeks.unshift({ week, percent: total / startedItems.length })
    week = addDays(week, -7)
  }

  return weeks
}
