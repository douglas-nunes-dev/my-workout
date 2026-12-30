import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router'
import { AuthField } from '../components/AuthField'
import { AuthLayout } from '../components/AuthLayout'
import { useSession } from '../hooks/useSession'
import { newPasswordSchema, type NewPasswordFormData } from '../schemas/passwordSchema'
import { getAuthErrorMessage, updatePassword } from '../services/auth'

// Tela aberta pelo link do e-mail "Esqueci minha senha".
// O link já faz o login; aqui a pessoa só escolhe a senha nova.
export function NewPassword() {
  const session = useSession()
  const navigate = useNavigate()
  const [errorMessage, setErrorMessage] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<NewPasswordFormData>({
    resolver: zodResolver(newPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  })

  async function onSubmit(data: NewPasswordFormData) {
    setErrorMessage('')
    try {
      await updatePassword(data.password)
      navigate('/')
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error))
    }
  }

  if (session === undefined) {
    return <p className="p-4 text-muted">Carregando...</p>
  }

  // Sem login = o link venceu, já foi usado ou a pessoa digitou o endereço
  if (session === null) {
    return (
      <AuthLayout title="Link inválido">
        <p>Este link venceu ou já foi usado.</p>
        <Link to="/esqueci-senha" className="block font-medium text-primary">
          Pedir outro link
        </Link>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Criar senha nova">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <AuthField
          id="password"
          label="Senha nova (mínimo 8 caracteres)"
          type="password"
          autoComplete="new-password"
          registration={register('password')}
          error={errors.password?.message}
        />
        <AuthField
          id="confirmPassword"
          label="Repita a senha"
          type="password"
          autoComplete="new-password"
          registration={register('confirmPassword')}
          error={errors.confirmPassword?.message}
        />

        {errorMessage && (
          <p className="rounded-lg bg-danger-soft p-2 text-center text-sm text-danger">
            {errorMessage}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-primary py-2 font-medium text-on-primary glow hover:bg-primary-hover disabled:opacity-50"
        >
          {isSubmitting ? 'Salvando...' : 'Salvar senha'}
        </button>
      </form>
    </AuthLayout>
  )
}
