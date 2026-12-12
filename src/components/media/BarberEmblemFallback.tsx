import React from 'react'
import { ScissorsIcon as Scissors } from '@phosphor-icons/react/dist/ssr'

interface BarberEmblemFallbackProps {
  className?: string
  label?: string
}

/**
 * Editorial circular seal emblem displayed in the Hero when no custom emblem media is configured
 * or if the configured image fails to load.
 */
export function BarberEmblemFallback({
  className = 'w-20 h-20 sm:w-28 sm:h-28 lg:w-32 lg:h-32',
  label = 'Emblema de barbería',
}: BarberEmblemFallbackProps) {
  return (
    <div
      role="img"
      aria-label={label}
      className={`relative inline-flex items-center justify-center rounded-full bg-atelier-surface-lowest/80 text-atelier-gold border border-atelier-gold/40 shadow-[0_12px_28px_rgba(0,0,0,0.75)] backdrop-blur-xs ${className}`}
    >
      {/* Ornamental double ring + subtle geometric ticks */}
      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="absolute inset-0 w-full h-full"
      >
        <circle
          cx="60"
          cy="60"
          r="53"
          stroke="currentColor"
          strokeOpacity="0.35"
          strokeWidth="1"
          strokeDasharray="2 4"
        />
        <circle
          cx="60"
          cy="60"
          r="46"
          stroke="currentColor"
          strokeOpacity="0.65"
          strokeWidth="1"
        />
        {/* Top and bottom diamond accents */}
        <path d="M60 10L62.5 13.5L60 17L57.5 13.5L60 10Z" fill="currentColor" fillOpacity="0.85" />
        <path d="M60 103L62.5 106.5L60 110L57.5 106.5L60 103Z" fill="currentColor" fillOpacity="0.85" />
        {/* Side hairline accents */}
        <line x1="11" y1="60" x2="18" y2="60" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1" />
        <line x1="102" y1="60" x2="109" y2="60" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1" />
      </svg>

      {/* Center Barber Scissors Mark */}
      <Scissors
        weight="duotone"
        className="relative z-10 w-8 h-8 sm:w-11 sm:h-11 lg:w-12 lg:h-12 text-atelier-gold drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]"
      />
    </div>
  )
}
