import type { Workout } from '../types'

// Data no formato do banco: "2027-01-03" (usa o horário do aparelho, não o UTC)
export function toDateText(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// "2027-01-03" vira "03/01/2027"
export function formatDateText(dateText: string) {
  const [year, month, day] = dateText.split('-')
  return `${day}/${month}/${year}`
}

// Diz se o treino ainda vai começar
export function isFutureWorkout(workout: Workout, todayText: string) {
  // Textos no formato ano-mês-dia podem ser comparados direto
  return (workout.start_date ?? '') > todayText
}

// Treino que vale hoje para um dia da semana (undefined = descanso).
// Se houver mais de um que já começou, vale o de data mais recente.
// Treino sem data de início conta como o mais antigo.
export function findWorkoutOfDay(workouts: Workout[], dayNumber: number, todayText: string) {
  let found: Workout | undefined
  for (const workout of workouts) {
    if (workout.day_of_week !== dayNumber || isFutureWorkout(workout, todayText)) {
      continue
    }
    if (!found || (workout.start_date ?? '') > (found.start_date ?? '')) {
      found = workout
    }
  }
  return found
}
