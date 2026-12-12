'use client'

import React, { useState } from 'react'

interface DemoLoginNoticeProps {
  email: string
  password: string
  resetIntervalLabel: string
}

function setNativeInputValue(input: HTMLInputElement, value: string) {
  const valueSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set
  valueSetter?.call(input, value)
  input.dispatchEvent(new Event('input', { bubbles: true }))
  input.dispatchEvent(new Event('change', { bubbles: true }))
}

export function DemoLoginNotice({ email, password, resetIntervalLabel }: DemoLoginNoticeProps) {
  const [filled, setFilled] = useState(false)

  const handleAutofill = () => {
    const emailInput = document.querySelector<HTMLInputElement>(
      'input[name="email"], input#field-email',
    )
    const passwordInput = document.querySelector<HTMLInputElement>(
      'input[name="password"], input#field-password',
    )

    if (emailInput) {
      setNativeInputValue(emailInput, email)
    }
    if (passwordInput) {
      setNativeInputValue(passwordInput, password)
    }

    setFilled(true)
  }

  return (
    <div className="barberos-demo-box" role="note" aria-label="Credenciales de acceso demo">
      <div className="barberos-demo-box__header">
        <span className="barberos-demo-box__badge">Modo Demo</span>
        <span className="barberos-demo-box__reset">Se reinicia {resetIntervalLabel}</span>
      </div>
      <p className="barberos-demo-box__desc">
        Explora y edita citas, barberos, servicios y contenido libremente. Los cambios se restauran
        automáticamente {resetIntervalLabel}.
      </p>
      <div className="barberos-demo-box__creds">
        <div>
          <span className="barberos-demo-box__label">Correo:</span>{' '}
          <code>{email}</code>
        </div>
        <div>
          <span className="barberos-demo-box__label">Clave:</span>{' '}
          <code>{password}</code>
        </div>
      </div>
      <button
        type="button"
        onClick={handleAutofill}
        className="barberos-demo-box__btn"
      >
        {filled ? 'Credenciales listas — haz clic en Iniciar sesión' : 'Autocompletar credenciales demo'}
      </button>
    </div>
  )
}
