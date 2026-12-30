import { Dumbbell } from 'lucide-react'
import type { ReactNode } from 'react'
import { ThemeToggle } from './ThemeToggle'

interface AuthLayoutProps {
  title?: string
  children: ReactNode
}

// Moldura das telas sem login (entrar, cadastro e senha): logo + cartão no centro
export function AuthLayout({ title, children }: AuthLayoutProps) {
  return (
    <div className="relative flex min-h-dvh items-center justify-center bg-page px-4 py-16 text-ink">
      <div className="absolute top-4 right-4">
        <ThemeToggle className="text-muted hover:text-ink" />
      </div>

      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-2">
          <Dumbbell size={40} className="text-primary" />
          <h1 className="text-2xl font-bold">My Workout</h1>
        </div>

        <div className="space-y-4 rounded-lg border border-line bg-card p-6">
          {title && <h2 className="text-lg font-semibold">{title}</h2>}
          {children}
        </div>
      </div>
    </div>
  )
}
