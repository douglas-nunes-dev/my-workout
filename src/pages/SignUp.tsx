import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, Navigate } from 'react-router'
import { AuthField } from '../components/AuthField'
import { AuthLayout } from '../components/AuthLayout'
import { ResendConfirmation } from '../components/ResendConfirmation'
import { useSession } from '../hooks/useSession'
import { signUpSchema, type SignUpFormData } from '../schemas/signUpSchema'
import { getAuthErrorMessage, signUp } from '../services/auth'

export function SignUp() {
  const session = useSession()
  const [errorMessage, setErrorMessage] = useState('')
  // Depois do cadastro, guarda o e-mail para mostrar o aviso de confirmação
  const [sentEmail, setSentEmail] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  })

  async function onSubmit(data: SignUpFormData) {
    setErrorMessage('')
    try {
      await signUp(data)
      setSentEmail(data.email)
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error))
    }
  }

  // Se já está logado, não precisa se cadastrar
  if (session) {
    return <Navigate to="/" replace />
  }

  // Cadastro feito: falta confirmar o e-mail.
  // Se o e-mail já tinha conta, o Supabase não avisa (para ninguém descobrir
  // quem usa o app) e nenhuma mensagem chega. Por isso a dica no final.
  if (sentEmail) {
    return (
      <AuthLayout title="Confirme seu e-mail">
        <p>
          Enviamos um link para <strong className="break-words">{sentEmail}</strong>. Clique nele
          para ativar sua conta.
        </p>
        <p className="text-sm text-muted">
          Não chegou? Olhe o spam. Se você já tinha conta com esse e-mail, é só entrar ou usar
          "Esqueci minha senha".
        </p>
        <ResendConfirmation email={sentEmail} />
        <Link
          to="/login"
          className="block w-full rounded-lg border border-line py-2 text-center font-medium hover:bg-hover"
        >
          Ir para o login
        </Link>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Criar conta">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <AuthField
          id="name"
          label="Nome"
          type="text"
          autoComplete="given-name"
          registration={register('name')}
          error={errors.name?.message}
        />
        <AuthField
          id="email"
          label="E-mail"
          type="email"
          autoComplete="email"
          registration={register('email')}
          error={errors.email?.message}
        />
        <AuthField
          id="password"
          label="Senha (mínimo 8 caracteres)"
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
          {isSubmitting ? 'Criando...' : 'Criar conta'}
        </button>
      </form>

      <p className="text-center text-sm text-muted">
        Já tem conta?{' '}
        <Link to="/login" className="font-medium text-primary">
          Entrar
        </Link>
      </p>
    </AuthLayout>
  )
}
