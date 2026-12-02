import React from 'react'
import Link from 'next/link'

export function AfterLogin() {
  return (
    <div className="barberos-login-footer">
      <Link href="/" className="barberos-login-backlink">
        ← Volver al sitio web
      </Link>
    </div>
  )
}
