import { z } from 'zod'
import { passwordRule } from './passwordSchema'

// Regras de validação do formulário de cadastro
export const signUpSchema = z
  .object({
    name: z.string().trim().min(1, 'Informe seu nome').max(50, 'Use no máximo 50 caracteres'),
    email: z.email('Informe um e-mail válido'),
    password: passwordRule,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'As senhas não são iguais',
    path: ['confirmPassword'], // campo que mostra o erro
  })

// Campos do formulário
export interface SignUpFormData {
  name: string
  email: string
  password: string
  confirmPassword: string
}
