import React from 'react'
import type { ServerProps } from 'payload'
import { BarberOsMark } from './BarberOsMark'

export async function AdminLogo(props: Partial<ServerProps>) {
  let shopName: string | null = null

  try {
    if (props?.payload) {
      const businessInfo = await props.payload.findGlobal({
        slug: 'business-info',
        depth: 0,
      })
      if (businessInfo?.brandName && typeof businessInfo.brandName === 'string') {
        shopName = businessInfo.brandName.trim()
      }
    }
  } catch {
    // Gracefully fall back if global is not yet initialized
  }

  return (
    <div className="barberos-logo">
      <div className="barberos-logo__mark">
        <BarberOsMark width={132} height={132} />
      </div>

      {shopName && (
        <span className="barberos-logo__subtitle">
          {shopName} · Administración
        </span>
      )}
    </div>
  )
}
