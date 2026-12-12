import React from 'react'
import { getDemoConfig } from '@/lib/demo'
import { DemoLoginNotice } from './DemoLoginNotice'

export function BeforeLogin() {
  const demo = getDemoConfig()

  return (
    <>
      <p className="barberos-login-subtitle">
        Acceso exclusivo para barberos y administradores. Gestiona citas, horarios y contenido en un
        solo lugar.
      </p>
      {demo.enabled && (
        <DemoLoginNotice
          email={demo.email}
          password={demo.password}
          resetIntervalLabel={demo.resetIntervalLabel}
        />
      )}
    </>
  )
}
