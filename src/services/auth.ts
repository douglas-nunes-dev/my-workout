import { isAuthError } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import type { SignUpFormData } from '../schemas/signUpSchema'

// Funções de cadastro, login e senha (Supabase Auth).
// Se o Supabase devolver erro, a função lança o erro ("throw")
// e a tela usa getAuthErrorMessage para mostrar o texto em português.

// Cria a conta. O Supabase envia o e-mail com o link de confirmação.
export async function signUp(formData: SignUpFormData) {
  const { error } = await supabase.auth.signUp({
    email: formData.email,
    password: formData.password,
    options: {
      // Fica em user_metadata.name (usado na saudação da tela inicial)
      data: { name: formData.name },
      // Para onde o link do e-mail leva
      emailRedirectTo: `${window.location.origin}/login`,
    },
  })

  if (error) {
    throw error
  }
}

// Envia de novo o e-mail de confirmação
export async function resendConfirmation(email: string) {
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email: email,
    options: { emailRedirectTo: `${window.location.origin}/login` },
  })

  if (error) {
    throw error
  }
}

export async function signIn(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) {
    throw error
  }
}

// Envia o e-mail com o link para criar uma senha nova
export async function sendPasswordReset(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/nova-senha`,
  })

  if (error) {
    throw error
  }
}

// Troca a senha do usuário logado (o link do e-mail já faz o login)
export async function updatePassword(password: string) {
  const { error } = await supabase.auth.updateUser({ password })

  if (error) {
    throw error
  }
}

// Diz se o login falhou porque o e-mail ainda não foi confirmado
export function isEmailNotConfirmed(error: unknown) {
  return isAuthError(error) && error.code === 'email_not_confirmed'
}

// Traduz o erro do Supabase para uma mensagem em português
export function getAuthErrorMessage(error: unknown) {
  let code: string | undefined = ''
  if (isAuthError(error)) {
    code = error.code
  }

  switch (code) {
    case 'invalid_credentials':
      return 'E-mail ou senha incorretos.'
    case 'email_not_confirmed':
      return 'Confirme seu e-mail antes de entrar. Procure a mensagem também no spam.'
    case 'user_already_exists':
    case 'email_exists':
      return 'Já existe uma conta com esse e-mail.'
    case 'signup_disabled':
      return 'Novos cadastros estão fechados no momento.'
    case 'email_address_invalid':
      return 'Esse e-mail não foi aceito. Confira se está certo.'
    case 'email_address_not_authorized':
      return 'O envio de e-mails do app ainda não está configurado.'
    case 'weak_password':
      return 'Senha muito fraca. Use uma senha mais difícil.'
    case 'same_password':
      return 'A nova senha precisa ser diferente da atual.'
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return 'Muitas tentativas. Espere um pouco e tente de novo.'
    default:
      return 'Algo deu errado. Verifique sua internet e tente de novo.'
  }
}
