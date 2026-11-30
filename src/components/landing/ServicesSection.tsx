'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'motion/react'
import type { ServiceItem, ServicesSectionProps } from '@/types/landing'

export type { ServiceItem, ServicesSectionProps }

const defaultServices: ServiceItem[] = [
  {
    id: 1,
    name: 'Corte de Cabello',
    duration: 30,
    price: 2,
    category: 'cortes',
    description:
      'Corte de cabello personalizado a tijera o máquina, definición de contornos y peinado final.',
  },
  {
    id: 2,
    name: 'Corte de Barba y Diseño',
    duration: 30,
    price: 3,
    category: 'barba',
    description:
      'Escultura, perfilado milimétrico y diseño de barba con toalla caliente y navaja tradicional.',
  },
  {
    id: 3,
    name: 'Corte + Limpieza Facial',
    duration: 45,
    price: 4,
    category: 'rituales',
    isSignature: true,
    description:
      'Corte de cabello completo combinado con exfoliación y limpieza facial purificante.',
  },
]

export function ServicesSection({
  title = 'Carta de Servicios',
  subtitle = 'Tarifas transparentes con productos botánicos y ritual completo incluido.',
  services,
}: ServicesSectionProps) {
  const displayServices = services && services.length > 0 ? services : defaultServices
  const [activeFilter, setActiveFilter] = useState<'all' | 'cortes' | 'barba' | 'rituales'>('all')

  const filteredServices = displayServices.filter((item) => {
    if (activeFilter === 'all') return true
    if (item.category) return item.category.toLowerCase() === activeFilter
    const name = item.name.toLowerCase()
    if (activeFilter === 'cortes') return name.includes('corte') || name.includes('fade')
    if (activeFilter === 'barba') return name.includes('barba')
    if (activeFilter === 'rituales') return name.includes('completa') || name.includes('facial') || name.includes('ritual')
    return true
  })

  return (
    <section id="servicios" className="w-full bg-atelier-bg py-16 sm:py-32 px-4 sm:px-6 lg:px-10">
      <div className="max-w-6xl mx-auto space-y-8 sm:space-y-12">
        {/* Section Header with Category Tabs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2">
          <div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl uppercase tracking-tight text-atelier-text font-normal">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-2 text-sm sm:text-base text-atelier-secondary/80 font-light">
                {subtitle}
              </p>
            )}
          </div>

          {/* Filter Pills */}
          <div className="inline-flex p-1 bg-atelier-surface-high gap-1 self-start md:self-auto rounded-sm overflow-x-auto max-w-full no-scrollbar">
            {(
              [
                { id: 'all', label: 'Todos' },
                { id: 'cortes', label: 'Cortes' },
                { id: 'barba', label: 'Barba' },
                { id: 'rituales', label: 'Rituales' },
              ] as const
            ).map((filter) => {
              const isActive = activeFilter === filter.id
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setActiveFilter(filter.id)}
                  className={`relative px-3.5 py-1.5 text-xs font-medium transition-colors shrink-0 rounded-xs active:scale-95 ${
                    isActive
                      ? 'text-atelier-accent font-semibold'
                      : 'text-atelier-secondary hover:text-atelier-text'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="active-filter-pill"
                      className="absolute inset-0 bg-atelier-surface-highest rounded-xs shadow-xs"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10">{filter.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Service Rows Catalog */}
        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {filteredServices.map((service) => {
              const isHighlight = service.isSignature || service.name.toLowerCase().includes('completa')

              return (
                <motion.div
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                  key={service.id}
                  className={`group p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 transition-colors duration-150 rounded-sm ${
                    isHighlight
                      ? 'bg-atelier-surface-high'
                      : 'bg-atelier-surface-low hover:bg-atelier-surface'
                  }`}
                >
                  <div className="md:max-w-2xl space-y-2">
                    <div className="flex items-center gap-3 flex-wrap">
                      <h3 className="text-lg sm:text-xl font-medium text-atelier-text group-hover:text-atelier-accent transition-colors">
                        {service.name}
                      </h3>
                      <span
                        className={`text-xs font-medium px-2.5 py-0.5 rounded-sm ${
                          isHighlight
                            ? 'bg-atelier-accent/20 text-atelier-accent'
                            : 'bg-atelier-surface-highest text-atelier-secondary'
                        }`}
                      >
                        {isHighlight ? 'Insignia · ' : ''}
                        {service.duration} minutos
                      </span>
                    </div>
                    {service.description && (
                      <p className="text-sm text-atelier-secondary/80 font-light leading-relaxed">
                        {service.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between md:justify-end gap-6 shrink-0">
                    <span className="text-2xl font-medium text-atelier-accent tabular-nums tracking-tight">
                      ${service.price}{' '}
                      <span className="text-xs font-normal text-atelier-secondary/70">USD</span>
                    </span>
                    <Link
                      href={`/booking?service=${service.id}`}
                      className={`inline-flex items-center px-5 py-2.5 text-xs font-medium transition-colors rounded-sm active:scale-95 ${
                        isHighlight
                          ? 'bg-atelier-accent text-stone-950 hover:bg-atelier-accent-hover'
                          : 'bg-atelier-border text-atelier-text hover:bg-atelier-accent hover:text-stone-950'
                      }`}
                    >
                      Reservar turno
                    </Link>
                  </div>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
