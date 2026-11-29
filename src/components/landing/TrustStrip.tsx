import React from 'react'
import {
  StarIcon as Star,
  UsersIcon as Users,
  CheckCircleIcon as CheckCircle,
  TrophyIcon as Trophy,
} from '@phosphor-icons/react/dist/ssr'
import type { TrustItem, TrustStripProps } from '@/types/landing'

export type { TrustItem, TrustStripProps }

const defaultItems: TrustItem[] = [
  { value: '4.9', label: 'Calificación promedio en Google Maps' },
  { value: '+3,500', label: 'Cortes y perfiles realizados' },
  { value: '100%', label: 'Puntualidad en citas agendadas' },
  { value: '3', label: 'Maestros barberos certificados' },
]

const icons = [Star, Users, CheckCircle, Trophy]

export function TrustStrip({ enabled = true, items }: TrustStripProps) {
  if (enabled === false) return null

  const displayItems = items && items.length > 0 ? items : defaultItems

  return (
    <section className="bg-atelier-surface-low">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 md:py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
          {displayItems.map((item, index) => {
            const Icon = icons[index % icons.length]
            return (
              <div
                key={item.id || index}
                className="flex flex-col items-center text-center"
              >
                <div className="flex items-center gap-2 mb-1.5 text-atelier-gold">
                  <Icon size={20} weight="fill" />
                  <span className="text-2xl sm:text-3xl font-light tracking-tight text-atelier-text">
                    {item.value}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-atelier-secondary/80 font-light">
                  {item.label}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
