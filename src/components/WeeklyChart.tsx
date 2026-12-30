import { useState } from 'react'
import { formatPercent } from '../utils/weightProgress'
import type { WeekPercent } from '../utils/weeklyProgress'
import { formatDateText } from '../utils/workoutSchedule'

interface WeeklyChartProps {
  weeks: WeekPercent[]
}

// Distância entre as linhas do gráfico: o menor passo que use no máximo 4 linhas
function getStep(range: number) {
  const steps = [5, 10, 20, 25, 50, 100, 200, 500, 1000]
  return steps.find((step) => range / step <= 4) ?? Math.ceil(range / 4)
}

// Gráfico de barras: uma barra por semana. Tocar na barra mostra o valor dela.
export function WeeklyChart({ weeks }: WeeklyChartProps) {
  // Semana tocada ("" = nenhuma, mostra a atual)
  const [selectedWeek, setSelectedWeek] = useState('')

  if (weeks.length === 0) {
    return null
  }

  const lastWeek = weeks[weeks.length - 1]
  const selected = weeks.find((item) => item.week === selectedWeek) ?? lastWeek

  // Limites do eixo: sempre inclui o zero; abaixo dele só se alguma carga caiu
  const percents = weeks.map((item) => item.percent)
  const highest = Math.max(0, ...percents)
  const lowest = Math.min(0, ...percents)
  const step = getStep(highest - lowest)
  let top = Math.ceil(highest / step) * step
  const bottom = Math.floor(lowest / step) * step
  if (top === 0 && bottom === 0) {
    top = step
  }

  // Valores das linhas: 0, 5, 10...
  const lines: number[] = []
  for (let value = bottom; value <= top; value += step) {
    lines.push(value)
  }

  // Altura em % da área do gráfico
  const range = top - bottom
  function getPosition(value: number) {
    return ((value - bottom) / range) * 100
  }

  const hasChange = percents.some((percent) => percent !== 0)

  return (
    <div>
      <p className="mb-3 text-center text-sm">
        <span className="text-muted">Semana de {formatDateText(selected.week)}: </span>
        <span className="font-semibold">{formatPercent(selected.percent)}</span>
      </p>

      <div className="relative ml-11 h-40">
        {/* Linhas de fundo com os valores */}
        {lines.map((value) => (
          <div
            key={value}
            className={value === 0 ? 'absolute inset-x-0 border-t border-muted' : 'absolute inset-x-0 border-t border-line'}
            style={{ bottom: `${getPosition(value)}%` }}
          >
            <span className="absolute right-full mr-2 -translate-y-1/2 text-xs text-muted">
              {value}%
            </span>
          </div>
        ))}

        {/* Barras (o botão ocupa a coluna inteira, para ser fácil de tocar) */}
        <div className="absolute inset-0 flex">
          {weeks.map((item) => {
            const isNegative = item.percent < 0
            const isSelected = item.week === selected.week

            let barClass = 'absolute left-1/2 w-3/5 max-w-6 -translate-x-1/2 '
            if (isNegative) {
              barClass += 'rounded-b bg-danger '
            } else {
              barClass += 'rounded-t bg-primary '
            }
            if (!isSelected) {
              barClass += 'opacity-60'
            }

            return (
              <button
                key={item.week}
                type="button"
                onClick={() => setSelectedWeek(item.week)}
                onMouseEnter={() => setSelectedWeek(item.week)}
                aria-label={`Semana de ${formatDateText(item.week)}: ${formatPercent(item.percent)}`}
                className="relative h-full flex-1"
              >
                <span
                  className={barClass}
                  style={{
                    bottom: `${getPosition(Math.min(0, item.percent))}%`,
                    height: `${(Math.abs(item.percent) / range) * 100}%`,
                  }}
                />
              </button>
            )
          })}
        </div>
      </div>

      {/* Datas embaixo das barras: "04/01" */}
      <div className="mt-2 ml-11 flex">
        {weeks.map((item) => (
          <span key={item.week} className="flex-1 text-center text-xs text-muted">
            {formatDateText(item.week).slice(0, 5)}
          </span>
        ))}
      </div>

      {!hasChange && (
        <p className="mt-3 text-center text-sm text-muted">
          As barras aparecem quando você mudar uma carga.
        </p>
      )}
    </div>
  )
}
