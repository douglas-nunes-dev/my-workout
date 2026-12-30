import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { AuthField } from '../components/AuthField'
import { AuthLayout } from '../components/AuthLayout'
import { forgotPasswordSchema, type ForgotPasswordFormData } from '../schemas/passwordSchema'
import { getAuthErrorMessage, sendPasswordReset } from '../services/auth'

export function ForgotPassword() {
  const [errorMessage, setErrorMessage] = useState('')
  const [wasSent, setWasSent] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  })

  async function onSubmit(data: ForgotPasswordFormData) {
    setErrorMessage('')
    try {
      await sendPasswordReset(data.email)
      setWasSent(true)
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error))
    }
  }

  return (
    <AuthLayout title="Esqueci minha senha">
      {wasSent ? (
        <p>
          Se existir uma conta com esse e-mail, você vai receber um link para criar uma senha nova.
          Olhe também o spam.
        </p>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <AuthField
            id="email"
            label="E-mail da sua conta"
            type="email"
            autoComplete="email"
            registration={register('email')}
            error={errors.email?.message}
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
            {isSubmitting ? 'Enviando...' : 'Enviar link'}
          </button>
        </form>
      )}

      <p className="text-center text-sm">
        <Link to="/login" className="font-medium text-primary">
          Voltar para o login
        </Link>
      </p>
    </AuthLayout>
  )
}
