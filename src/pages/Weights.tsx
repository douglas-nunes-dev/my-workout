import { ChevronDown, ChevronUp } from 'lucide-react'
import { useEffect, useState } from 'react'
import { PageTitle } from '../components/PageTitle'
import { WeeklyChart } from '../components/WeeklyChart'
import { muscleGroups } from '../constants/muscleGroups'
import { getExercises } from '../services/exercises'
import { getWeightLogs, getWeightProgress } from '../services/weights'
import { getWorkouts } from '../services/workouts'
import type { Exercise, WeightLog, WeightProgress, Workout } from '../types'
import { formatPercent, formatWeight, getAveragePercent, getPercent } from '../utils/weightProgress'
import { getWeeklyPercents } from '../utils/weeklyProgress'
import { formatDateText, toDateText } from '../utils/workoutSchedule'

// Aba "Cargas": evolução das cargas por grupo muscular
export function Weights() {
  // undefined = carregando
  const [progress, setProgress] = useState<WeightProgress[] | undefined>(undefined)
  const [logs, setLogs] = useState<WeightLog[]>([])
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [workouts, setWorkouts] = useState<Workout[]>([])
  const [errorMessage, setErrorMessage] = useState('')

  // Treino escolhido no filtro ("" = todos)
  const [workoutId, setWorkoutId] = useState('')
  // Grupo muscular aberto ("" = todos fechados)
  const [openGroup, setOpenGroup] = useState('')

  useEffect(() => {
    async function loadData() {
      try {
        const exercisesResult = await getExercises()
        const workoutsResult = await getWorkouts()
        const logsResult = await getWeightLogs()
        const progressResult = await getWeightProgress()
        setLogs(logsResult)
        setExercises(exercisesResult)
        setWorkouts(workoutsResult)
        setProgress(progressResult)
      } catch {
        setErrorMessage('Não foi possível carregar as cargas.')
      }
    }
    loadData()
  }, [])

  if (errorMessage) {
    return <p className="text-danger">{errorMessage}</p>
  }

  if (progress === undefined) {
    return <p className="text-muted">Carregando...</p>
  }

  if (progress.length === 0) {
    return (
      <>
        <PageTitle>Cargas</PageTitle>
        <p className="text-muted">
          Nenhuma carga anotada ainda. Abra um treino, toque em um exercício e depois em "Editar
          carga". A partir daí, sua evolução aparece aqui.
        </p>
      </>
    )
  }

  const todayText = toDateText(new Date())

  // Só as cargas do treino escolhido
  const visibleItems = progress.filter((item) => {
    return workoutId === '' || item.workout_id === workoutId
  })

  // Cargas dos exercícios de um grupo muscular, em ordem alfabética
  function getItemsOfGroup(group: string) {
    const groupItems = visibleItems.filter((item) => {
      const exercise = exercises.find((option) => option.id === item.exercise_id)
      return exercise?.muscle_group === group
    })
    return groupItems.sort((a, b) => {
      return getExerciseName(a.exercise_id).localeCompare(getExerciseName(b.exercise_id))
    })
  }

  function getExerciseName(exerciseId: string) {
    const exercise = exercises.find((option) => option.id === exerciseId)
    return exercise?.name ?? ''
  }

  function getWorkoutName(id: string) {
    const workout = workouts.find((option) => option.id === id)
    return workout?.name ?? 'Treino excluído'
  }

  function handleToggle(group: string) {
    if (openGroup === group) {
      setOpenGroup('')
    } else {
      setOpenGroup(group)
    }
  }

  // Só mostra os grupos que têm alguma carga
  const visibleGroups = muscleGroups.filter((group) => getItemsOfGroup(group).length > 0)

  return (
    <>
      <PageTitle>Cargas</PageTitle>

      <label htmlFor="workout" className="mb-1 block text-sm font-medium">
        Treino
      </label>
      <select
        id="workout"
        value={workoutId}
        onChange={(event) => setWorkoutId(event.target.value)}
        className="w-full rounded-lg border border-line bg-card px-3 py-2 focus:border-primary focus:outline-hidden"
      >
        <option value="">Todos os treinos</option>
        {workouts.map((workout) => (
          <option key={workout.id} value={workout.id}>
            {workout.name}
            {workout.description && ` · ${workout.description}`}
          </option>
        ))}
      </select>

      {visibleItems.length === 0 ? (
        <p className="mt-6 text-muted">Nenhuma carga anotada neste treino ainda.</p>
      ) : (
        <>
          {/* Evolução geral */}
          <div className="mt-4 rounded-lg border border-line bg-card p-4 text-center">
            <p className="text-sm text-muted">Evolução média</p>
            <PercentText percent={getAveragePercent(visibleItems)} className="text-4xl font-bold" />
            <p className="mb-5 text-sm text-muted">da primeira carga anotada até a atual</p>
            <WeeklyChart weeks={getWeeklyPercents(visibleItems, logs, todayText)} />
          </div>

          <h3 className="mt-8 mb-3 text-sm font-semibold tracking-wide text-muted">
            POR GRUPO MUSCULAR
          </h3>
          <ul className="space-y-2">
            {visibleGroups.map((group) => {
              const items = getItemsOfGroup(group)
              const isOpen = openGroup === group

              return (
                <li key={group} className="rounded-lg border border-line bg-card">
                  <button
                    type="button"
                    onClick={() => handleToggle(group)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center gap-3 p-4 text-left"
                  >
                    <span className="flex-1">
                      <span className="block font-semibold">{group}</span>
                      <span className="block text-sm text-muted">
                        {items.length === 1 ? '1 exercício' : `${items.length} exercícios`}
                      </span>
                    </span>
                    <PercentText percent={getAveragePercent(items)} className="text-lg font-bold" />
                    {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                  </button>

                  {isOpen && (
                    <div className="border-t border-line px-4 pt-4">
                      <WeeklyChart weeks={getWeeklyPercents(items, logs, todayText)} />
                    </div>
                  )}
                  {isOpen && (
                    <ul className="px-4 pt-2">
                      {items.map((item) => (
                        <li
                          key={item.workout_id + item.exercise_id}
                          className="flex items-center gap-3 border-b border-line py-3 last:border-b-0"
                        >
                          <div className="flex-1">
                            <p className="font-medium">{getExerciseName(item.exercise_id)}</p>
                            <p className="text-sm">
                              {formatWeight(item.first_weight)} → {formatWeight(item.last_weight)}
                            </p>
                            <p className="text-sm text-muted">
                              {getWorkoutName(item.workout_id)} · desde{' '}
                              {formatDateText(item.first_date)}
                            </p>
                          </div>
                          <PercentText percent={getPercent(item)} className="font-semibold" />
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              )
            })}
          </ul>
        </>
      )}
    </>
  )
}

interface PercentTextProps {
  percent: number
  className: string
}

// "+25%" na cor de destaque, "-5%" em vermelho, "0%" em cinza
function PercentText({ percent, className }: PercentTextProps) {
  const text = formatPercent(percent)

  let colorClass = 'text-muted'
  if (text.startsWith('+')) {
    colorClass = 'text-primary'
  } else if (text.startsWith('-')) {
    colorClass = 'text-danger'
  }

  return <span className={`block ${className} ${colorClass}`}>{text}</span>
}
