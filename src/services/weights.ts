import { supabase } from '../lib/supabase'
import type { WeightLog, WeightProgress } from '../types'

// Primeira e última carga de cada exercício em cada treino.
// O histórico é gravado pelo próprio banco quando a carga muda
// (supabase/005-historico-de-cargas.sql).
export async function getWeightProgress() {
  const { data, error } = await supabase.from('weight_progress').select('*')

  if (error) {
    throw error
  }
  return data as WeightProgress[]
}

// Histórico para o gráfico por semana. Vem do mais novo para o mais antigo porque
// o Supabase devolve no máximo 1000 linhas: se passar disso, faltam só as antigas.
export async function getWeightLogs() {
  const { data, error } = await supabase
    .from('weight_logs')
    .select('workout_id, exercise_id, weight_kg, logged_on')
    .order('logged_on', { ascending: false })

  if (error) {
    throw error
  }
  return data as WeightLog[]
}
