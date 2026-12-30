import { z } from 'zod'

// Regra da senha, usada no cadastro e na troca de senha
export const passwordRule = z
  .string()
  .min(8, 'A senha precisa ter pelo menos 8 caracteres')
  .max(72, 'A senha pode ter no máximo 72 caracteres')

// "Esqueci minha senha": só o e-mail
export const forgotPasswordSchema = z.object({
  email: z.email('Informe um e-mail válido'),
})

export interface ForgotPasswordFormData {
  email: string
}

// Criar a senha nova
export const newPasswordSchema = z
  .object({
    password: passwordRule,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'As senhas não são iguais',
    path: ['confirmPassword'], // campo que mostra o erro
  })

export interface NewPasswordFormData {
  password: string
  confirmPassword: string
}
