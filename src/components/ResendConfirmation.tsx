import { useState } from 'react'
import { getAuthErrorMessage, resendConfirmation } from '../services/auth'

interface ResendConfirmationProps {
  email: string
}

// Botão que envia de novo o e-mail de confirmação do cadastro
export function ResendConfirmation({ email }: ResendConfirmationProps) {
  const [isSending, setIsSending] = useState(false)
  const [message, setMessage] = useState('')

  async function handleResend() {
    setIsSending(true)
    setMessage('')
    try {
      await resendConfirmation(email)
      setMessage('Pedido feito! Confira sua caixa de entrada e o spam.')
    } catch (error) {
      setMessage(getAuthErrorMessage(error))
    }
    setIsSending(false)
  }

  return (
    <div className="space-y-2 text-center text-sm">
      <button
        type="button"
        onClick={handleResend}
        disabled={isSending}
        className="font-medium text-primary disabled:opacity-50"
      >
        {isSending ? 'Enviando...' : 'Reenviar e-mail de confirmação'}
      </button>
      {message && <p className="text-muted">{message}</p>}
    </div>
  )
}
