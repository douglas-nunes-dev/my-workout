import { supabase } from '../lib/supabase'
import type { WeightProgress } from '../types'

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
