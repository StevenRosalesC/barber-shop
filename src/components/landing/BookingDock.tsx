'use client'

import React, { useState } from 'react'
import type { ServiceItem } from '@/types/landing'
import {
  CalendarBlankIcon as CalendarBlank,
  LockKeyIcon as LockKey,
  ArrowRightIcon as ArrowRight,
  CheckCircleIcon as CheckCircle,
  SpinnerGapIcon as SpinnerGap,
  ChatCircleDotsIcon as ChatCircleDots,
} from '@phosphor-icons/react'

export interface BookingDockProps {
  services?: ServiceItem[]
}

const defaultBookingServices: ServiceItem[] = [
  { id: 1, name: 'Corte de Cabello', duration: 30, price: 2 },
  { id: 2, name: 'Corte de Barba y Diseño', duration: 30, price: 3 },
  { id: 3, name: 'Corte + Limpieza Facial', duration: 45, price: 4 },
]

export function BookingDock({ services }: BookingDockProps = {}) {
  const displayServices = services && services.length > 0 ? services : defaultBookingServices
  const [selectedService, setSelectedService] = useState<string>(() => String(displayServices[0]?.id || '1'))
  const [selectedBarber, setSelectedBarber] = useState('any')
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date()
    return today.toISOString().split('T')[0]
  })
  const [selectedSlot, setSelectedSlot] = useState('12:30 PM')
  const [bookingStatus, setBookingStatus] = useState<'idle' | 'loading' | 'success'>('idle')

  const timeSlots = [
    { time: '11:00 AM', available: true },
    { time: '12:30 PM', available: true },
    { time: '02:15 PM', available: true },
    { time: '04:00 PM', available: true },
    { time: '05:45 PM', available: true },
    { time: '07:00 PM', available: false },
  ]

  const handleConfirm = () => {
    if (bookingStatus !== 'idle') return
    setBookingStatus('loading')
    setTimeout(() => {
      setBookingStatus('success')
      setTimeout(() => {
        setBookingStatus('idle')
      }, 3500)
    }, 900)
  }

  return (
    <section
      id="booking-dock"
      className="w-full bg-atelier-surface-low py-16 sm:py-32 px-4 sm:px-6 lg:px-10 relative overflow-hidden"
    >
      <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-atelier-gold/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-5xl mx-auto space-y-8 sm:space-y-12 relative z-10" data-ui="booking">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <span className="text-xs font-medium text-atelier-gold block">
            Agenda en tiempo real
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl uppercase tracking-tight text-atelier-text font-normal">
            Asegura tu Sesión
          </h2>
          <p className="text-xs sm:text-base text-atelier-secondary/80 font-light">
            Selecciona tu servicio y horario preferido. Recibirás confirmación instantánea por WhatsApp y sincronización con tu Google Calendar.
          </p>
        </div>

        {/* Quick Reservation Interactive Card */}
        <div className="bg-atelier-surface-high p-5 sm:p-10 rounded-sm">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {/* Column 1: Choose Service */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-atelier-secondary block">
                1. Servicio deseado
              </label>
              <select
                value={selectedService}
                onChange={(e) => setSelectedService(e.target.value)}
                className="w-full bg-atelier-surface-low p-3.5 text-base sm:text-sm text-atelier-text focus:outline-none rounded-sm"
              >
                {displayServices.map((s) => (
                  <option key={s.id} value={String(s.id)}>
                    {s.name} (${s.price} USD · {s.duration}m)
                  </option>
                ))}
              </select>
            </div>

            {/* Column 2: Choose Barber */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-atelier-secondary block">
                2. Maestro barbero
              </label>
              <select
                value={selectedBarber}
                onChange={(e) => setSelectedBarber(e.target.value)}
                className="w-full bg-atelier-surface-low p-3.5 text-base sm:text-sm text-atelier-text focus:outline-none rounded-sm"
              >
                <option value="any">Cualquier maestro disponible (más rápido)</option>
                <option value="julian">Julián V. · Master Barber (Visagismo)</option>
                <option value="marcos">Marcos D. · Afeitado clásico y navaja</option>
                <option value="lucas">Lucas S. · Fades y tendencias</option>
              </select>
            </div>

            {/* Column 3: Choose Date */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-atelier-secondary block">
                3. Fecha del turno
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full bg-atelier-surface-low p-3.5 text-base sm:text-sm text-atelier-text focus:outline-none rounded-sm"
              />
            </div>
          </div>

          {/* Available Hour Slots Selector */}
          <div className="mt-8 pt-6 space-y-3">
            <label className="text-xs font-medium text-atelier-secondary block">
              Horarios disponibles para la fecha seleccionada
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-1">
              {timeSlots.map((slot) => {
                const isSelected = selectedSlot === slot.time
                const isAvailable = slot.available

                return (
                  <button
                    key={slot.time}
                    type="button"
                    disabled={!isAvailable}
                    onClick={() => isAvailable && setSelectedSlot(slot.time)}
                    className={`py-2.5 px-3 text-center text-xs sm:text-sm transition-colors duration-150 rounded-sm ${
                      !isAvailable
                        ? 'bg-atelier-surface-low/50 text-atelier-secondary/30 line-through cursor-not-allowed'
                        : isSelected
                        ? 'bg-atelier-gold text-stone-950 font-medium'
                        : 'bg-atelier-surface-low text-atelier-secondary hover:bg-atelier-surface-highest hover:text-atelier-text'
                    }`}
                  >
                    {slot.time}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Submission Trigger & Reassurance */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 pt-6">
            <div className="flex items-center gap-2 text-atelier-secondary text-xs font-light">
              <LockKey size={18} className="text-atelier-gold shrink-0" />
              <span>Sin cobros por adelantado · Pago directo en recepción al finalizar</span>
            </div>

            <button
              type="button"
              onClick={handleConfirm}
              disabled={bookingStatus === 'loading'}
              className={`w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-3.5 text-sm font-medium transition-colors duration-150 rounded-sm ${
                bookingStatus === 'success'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-atelier-gold hover:bg-atelier-gold-hover text-stone-950'
              }`}
            >
              {bookingStatus === 'loading' && (
                <>
                  <SpinnerGap size={18} className="animate-spin" />
                  <span>Procesando...</span>
                </>
              )}
              {bookingStatus === 'success' && (
                <>
                  <CheckCircle size={18} weight="fill" />
                  <span>¡Turno reservado con éxito!</span>
                </>
              )}
              {bookingStatus === 'idle' && (
                <>
                  <span>Confirmar turno en 1 clic</span>
                  <ArrowRight size={16} weight="bold" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Concierge Contact Link */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 text-center">
          <span className="text-xs sm:text-sm text-atelier-secondary font-light">
            ¿Prefieres coordinar una cita especial o para eventos de bodas?
          </span>
          <a
            href="https://wa.me"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-atelier-gold hover:underline"
          >
            <ChatCircleDots size={16} />
            <span>Contactar Concierge WhatsApp</span>
          </a>
        </div>
      </div>
    </section>
  )
}
