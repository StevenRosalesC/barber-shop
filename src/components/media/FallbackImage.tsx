'use client'

import React, { useEffect, useState } from 'react'

interface FallbackImageProps {
  src?: string | null
  fallbackSrc?: string | null
  alt: string
  className?: string
  loading?: 'lazy' | 'eager'
  fallbackNode?: React.ReactNode
}

/**
 * Resilient image component that degrades gracefully:
 * 1. Tries `src`
 * 2. On missing/error, tries `fallbackSrc` (if different)
 * 3. On missing/error, renders `fallbackNode` (icon or editorial placeholder)
 */
export function FallbackImage({
  src,
  fallbackSrc,
  alt,
  className,
  loading,
  fallbackNode = null,
}: FallbackImageProps) {
  const cleanSrc = src?.trim() || null
  const cleanFallback = fallbackSrc?.trim() || null

  const initialSrc = cleanSrc || cleanFallback
  const [currentSrc, setCurrentSrc] = useState<string | null>(initialSrc)
  const [exhausted, setExhausted] = useState<boolean>(!initialSrc)

  useEffect(() => {
    const next = cleanSrc || cleanFallback
    setCurrentSrc(next)
    setExhausted(!next)
  }, [cleanSrc, cleanFallback])

  const handleError = () => {
    if (currentSrc && cleanFallback && currentSrc !== cleanFallback) {
      setCurrentSrc(cleanFallback)
      return
    }
    setExhausted(true)
  }

  if (exhausted || !currentSrc) {
    return <>{fallbackNode}</>
  }

  return (
    <img
      src={currentSrc}
      alt={alt}
      className={className}
      loading={loading}
      onError={handleError}
    />
  )
}
