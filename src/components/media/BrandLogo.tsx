'use client'

import React, { useEffect, useState } from 'react'
import { ScissorsIcon as Scissors } from '@phosphor-icons/react'
import type { Media } from '@/payload-types'
import { extractMediaUrl } from '@/lib/mediaFallback'

interface BrandLogoProps {
  logo?: number | Media | string | null
  brandName?: string | null
  variant?: 'navbar' | 'footer'
}

/**
 * Renders the brand logo image when available, automatically falling back to a crisp
 * Scissors icon badge if no media is configured or if the image fails to load.
 */
export function BrandLogo({
  logo,
  brandName = 'Barbershop',
  variant = 'navbar',
}: BrandLogoProps) {
  const logoUrl = extractMediaUrl(logo)
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    setHasError(false)
  }, [logoUrl])

  if (logoUrl && !hasError) {
    return (
      <img
        src={logoUrl}
        alt={brandName || 'Logo'}
        onError={() => setHasError(true)}
        className={
          variant === 'navbar'
            ? 'h-7 sm:h-8 w-auto object-contain'
            : 'h-7 w-auto object-contain'
        }
      />
    )
  }

  if (variant === 'footer') {
    return (
      <div
        aria-hidden="true"
        className="w-7 h-7 rounded-sm bg-atelier-surface-low border border-atelier-gold/20 flex items-center justify-center text-atelier-gold shrink-0"
      >
        <Scissors size={16} weight="bold" />
      </div>
    )
  }

  return (
    <div
      aria-hidden="true"
      className="w-8 h-8 sm:w-9 sm:h-9 rounded-sm bg-atelier-surface-low border border-atelier-gold/20 flex items-center justify-center text-atelier-gold group-hover:bg-atelier-gold group-hover:text-stone-950 transition-colors shrink-0"
    >
      <Scissors size={18} weight="bold" />
    </div>
  )
}
