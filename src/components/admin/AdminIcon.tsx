import React from 'react'
import { BarberOsMark } from './BarberOsMark'

export function AdminIcon() {
  return (
    <span
      className="barberos-icon"
      aria-label="BarberOS"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '32px',
        height: '32px',
        borderRadius: '9999px',
        backgroundColor: '#131315',
        color: '#D49B42',
        padding: '2px',
        flexShrink: 0,
      }}
    >
      <BarberOsMark width={28} height={28} />
    </span>
  )
}
