import type { UseFormRegisterReturn } from 'react-hook-form'

interface AuthFieldProps {
  id: string
  label: string
  type: string // "text", "email" ou "password"
  autoComplete: string // ajuda o navegador a preencher e salvar a senha
  registration: UseFormRegisterReturn // resultado do register('campo')
  error?: string
}

// Campo das telas de login, cadastro e senha: rótulo + input + mensagem de erro
export function AuthField({ id, label, type, autoComplete, registration, error }: AuthFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        type={type}
        autoComplete={autoComplete}
        {...registration}
        className="w-full rounded-lg border border-line bg-card px-3 py-2 focus:border-primary focus:outline-hidden"
      />
      {error && <p className="mt-1 text-sm text-danger">{error}</p>}
    </div>
  )
}
