import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useNavigate } from 'react-router'
import { AuthField } from '../components/AuthField'
import { AuthLayout } from '../components/AuthLayout'
import { ResendConfirmation } from '../components/ResendConfirmation'
import { useSession } from '../hooks/useSession'
import { loginSchema, type LoginFormData } from '../schemas/loginSchema'
import { getAuthErrorMessage, isEmailNotConfirmed, signIn } from '../services/auth'

// Quando o link do e-mail venceu ou já foi usado, o Supabase abre esta tela
// com o erro no fim do endereço: /login#error=access_denied&error_code=otp_expired
function getLinkError() {
  const params = new URLSearchParams(window.location.hash.slice(1))
  if (params.get('error')) {
    return 'O link do e-mail venceu ou já foi usado. Tente entrar; se precisar, peça outro link.'
  }
  return ''
}

export function Login() {
  const session = useSession()
  const navigate = useNavigate()
  const [loginError, setLoginError] = useState(getLinkError)
  // E-mail que ainda falta confirmar (mostra o botão de reenviar)
  const [unconfirmedEmail, setUnconfirmedEmail] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  async function onSubmit(data: LoginFormData) {
    setLoginError('')
    setUnconfirmedEmail('')

    try {
      await signIn(data.email, data.password)
      navigate('/')
    } catch (error) {
      setLoginError(getAuthErrorMessage(error))
      if (isEmailNotConfirmed(error)) {
        setUnconfirmedEmail(data.email)
      }
    }
  }

  // Se já está logado, não precisa ver a tela de login
  if (session) {
    return <Navigate to="/" replace />
  }

  return (
    <AuthLayout>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
          label="Senha"
          type="password"
          autoComplete="current-password"
          registration={register('password')}
          error={errors.password?.message}
        />

        {loginError && (
          <p className="rounded-lg bg-danger-soft p-2 text-center text-sm text-danger">{loginError}</p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-primary py-2 font-medium text-on-primary glow hover:bg-primary-hover disabled:opacity-50"
        >
          {isSubmitting ? 'Entrando...' : 'Entrar'}
        </button>
      </form>

      {unconfirmedEmail && <ResendConfirmation email={unconfirmedEmail} />}

      <p className="text-center text-sm">
        <Link to="/esqueci-senha" className="text-muted hover:text-ink">
          Esqueci minha senha
        </Link>
      </p>

      <Link
        to="/cadastro"
        className="block w-full rounded-lg border border-line py-2 text-center font-medium hover:bg-hover"
      >
        Criar conta
      </Link>
    </AuthLayout>
  )
}
