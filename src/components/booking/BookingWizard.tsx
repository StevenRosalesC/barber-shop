'use client'

import React, { useState, useEffect, useMemo, useTransition } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'motion/react'
import {
  ScissorsIcon as Scissors,
  ClockIcon as Clock,
  CalendarBlankIcon as CalendarBlank,
  UserIcon as User,
  CheckCircleIcon as CheckCircle,
  ArrowLeftIcon as ArrowLeft,
  ArrowRightIcon as ArrowRight,
  PhoneIcon as Phone,
  EnvelopeSimpleIcon as EnvelopeSimple,
  SparkleIcon as Sparkle,
  MapPinIcon as MapPin,
} from '@phosphor-icons/react'
import type { ServiceItem, BusinessInfo } from '@/types/landing'
import { DEFAULT_MIN_LEAD_TIME_MINUTES, formatLeadTimeLabel } from '@/lib/availability'
import { extractMediaAlt, extractMediaUrl, getInitials } from '@/lib/mediaFallback'
import { FallbackImage } from '@/components/media/FallbackImage'
import { LoyaltyCard } from '@/components/loyalty/LoyaltyCard'

export interface BarberItem {
  id: number | string
  name: string
  bio?: string | null
  photo?: any
}

interface BookingWizardProps {
  initialServices: ServiceItem[]
  barbers: BarberItem[]
  businessInfo?: BusinessInfo | null
  initialServiceId?: string | null
  minLeadTimeMinutes?: number
  initialVerifiedEmail?: string | null
  initialClientName?: string | null
  initialClientPhone?: string | null
}

type WizardStep = 'service' | 'datetime' | 'details' | 'confirm'

export function BookingWizard({
  initialServices,
  barbers,
  businessInfo,
  initialServiceId,
  minLeadTimeMinutes = DEFAULT_MIN_LEAD_TIME_MINUTES,
  initialVerifiedEmail = null,
  initialClientName = null,
  initialClientPhone = null,
}: BookingWizardProps) {
  // 1. Wizard State
  const [currentStep, setCurrentStep] = useState<WizardStep>('service')

  // Selected Service
  const [selectedServiceId, setSelectedServiceId] = useState<string | number>(() => {
    if (initialServiceId) {
      const match = initialServices.find((s) => String(s.id) === String(initialServiceId))
      if (match) return match.id
    }
    return initialServices[0]?.id || ''
  })

  // Selected Barber ('any' or barber.id)
  const [selectedBarberId, setSelectedBarberId] = useState<string>('any')

  // Selected Date ('YYYY-MM-DD')
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    return tomorrow.toISOString().split('T')[0]
  })

  // Selected Time Slot ('HH:MM')
  const [selectedTime, setSelectedTime] = useState<string>('')

  // Time Slots State
  const [availableSlots, setAvailableSlots] = useState<string[]>([])
  const [loadingSlots, setLoadingSlots] = useState<boolean>(false)
  const [slotsError, setSlotsError] = useState<string | null>(null)

  // Current Calendar Month & Year for the Date Picker
  const [calendarMonth, setCalendarMonth] = useState(() => new Date().getMonth())
  const [calendarYear, setCalendarYear] = useState(() => new Date().getFullYear())

  // Client Details Form State
  const [clientName, setClientName] = useState(initialClientName || '')
  const [clientEmail, setClientEmail] = useState(initialVerifiedEmail || '')
  const [clientPhone, setClientPhone] = useState(initialClientPhone || '')
  const [clientNotes, setClientNotes] = useState('')
  const [privacyAccepted, setPrivacyAccepted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  // Email OTP Verification State (Trusted device cookie remembers verified email)
  const [verifiedEmail, setVerifiedEmail] = useState<string | null>(
    initialVerifiedEmail ? initialVerifiedEmail.trim().toLowerCase() : null,
  )
  const [otpSent, setOtpSent] = useState(false)
  const [otpCode, setOtpCode] = useState('')
  const [demoOtpCode, setDemoOtpCode] = useState<string | null>(null)
  const [sendingOtp, setSendingOtp] = useState(false)
  const [otpCooldown, setOtpCooldown] = useState(0)

  const normalizedInputEmail = clientEmail.trim().toLowerCase()
  const isEmailVerified = Boolean(verifiedEmail && verifiedEmail === normalizedInputEmail)

  useEffect(() => {
    if (otpCooldown <= 0) return
    const timer = setInterval(() => {
      setOtpCooldown((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => clearInterval(timer)
  }, [otpCooldown])

  // Confirmed Appointment Result
  const [confirmedAppointment, setConfirmedAppointment] = useState<any>(null)

  // Selected Service Object
  const selectedService = useMemo(() => {
    return initialServices.find((s) => String(s.id) === String(selectedServiceId)) || initialServices[0]
  }, [initialServices, selectedServiceId])

  // Selected Barber Object
  const selectedBarber = useMemo(() => {
    if (selectedBarberId === 'any') return null
    return barbers.find((b) => String(b.id) === String(selectedBarberId)) || null
  }, [barbers, selectedBarberId])

  // Fetch available slots when Service, Barber, or Date changes
  useEffect(() => {
    if (!selectedService || !selectedDate) return

    let isMounted = true
    setLoadingSlots(true)
    setSlotsError(null)

    const effectiveBarberId = selectedBarberId !== 'any' ? selectedBarberId : barbers[0]?.id || '1'
    const query = new URLSearchParams({
      serviceId: String(selectedService.id),
      barberId: String(effectiveBarberId),
      date: selectedDate,
    })

    fetch(`/api/availability?${query.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        if (!isMounted) return
        if (data.availableSlots) {
          setAvailableSlots(data.availableSlots)
        } else {
          setAvailableSlots([])
        }
      })
      .catch((err) => {
        if (!isMounted) return
        console.error('Error fetching availability:', err)
        setSlotsError('No se pudieron cargar los horarios para esta fecha.')
        setAvailableSlots([])
      })
      .finally(() => {
        if (isMounted) setLoadingSlots(false)
      })

    return () => {
      isMounted = false
    }
  }, [selectedService, selectedBarberId, selectedDate, barbers])

  // Calendar Helpers
  const daysInMonth = useMemo(() => {
    return new Date(calendarYear, calendarMonth + 1, 0).getDate()
  }, [calendarYear, calendarMonth])

  const firstDayOfWeek = useMemo(() => {
    // 0 = Sunday, 1 = Monday...
    return new Date(calendarYear, calendarMonth, 1).getDay()
  }, [calendarYear, calendarMonth])

  const monthNames = [
    'Enero',
    'Febrero',
    'Marzo',
    'Abril',
    'Mayo',
    'Junio',
    'Julio',
    'Agosto',
    'Septiembre',
    'Octubre',
    'Noviembre',
    'Diciembre',
  ]

  const handlePrevMonth = () => {
    const today = new Date()
    if (calendarYear === today.getFullYear() && calendarMonth <= today.getMonth()) return
    if (calendarMonth === 0) {
      setCalendarMonth(11)
      setCalendarYear((y) => y - 1)
    } else {
      setCalendarMonth((m) => m - 1)
    }
  }

  const handleNextMonth = () => {
    if (calendarMonth === 11) {
      setCalendarMonth(0)
      setCalendarYear((y) => y + 1)
    } else {
      setCalendarMonth((m) => m + 1)
    }
  }

  // Request 6-digit email verification code
  const requestOtpCode = async (): Promise<boolean> => {
    setFormError(null)
    const email = clientEmail.trim().toLowerCase()
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError('Ingresa un correo electrónico válido.')
      return false
    }

    try {
      setSendingOtp(true)
      const res = await fetch('/api/booking/otp/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data = await res.json()

      if (!res.ok) {
        if (typeof data.retryAfterSeconds === 'number' && data.retryAfterSeconds > 0) {
          setOtpCooldown(data.retryAfterSeconds)
        }
        throw new Error(data.error || 'No se pudo enviar el código de verificación.')
      }

      if (data.alreadyVerified) {
        setVerifiedEmail(email)
        setOtpSent(false)
        setOtpCode('')
        setDemoOtpCode(null)
        return true
      }

      const receivedDemoCode = typeof data.demoCode === 'string' ? data.demoCode : null
      setOtpSent(true)
      setDemoOtpCode(receivedDemoCode)
      setOtpCode(receivedDemoCode ?? '')
      setOtpCooldown(typeof data.cooldownSeconds === 'number' ? data.cooldownSeconds : 60)
      return false
    } catch (err: any) {
      setFormError(err.message || 'No se pudo enviar el código de verificación.')
      return false
    } finally {
      setSendingOtp(false)
    }
  }

  // Handle Form Submission
  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError(null)

    if (!clientName.trim() || !clientEmail.trim() || !clientPhone.trim()) {
      setFormError('Por favor completa todos los campos requeridos.')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clientEmail.trim())) {
      setFormError('Ingresa un correo electrónico válido.')
      return
    }

    if (!privacyAccepted) {
      setFormError('Debes aceptar la Política de Privacidad para confirmar tu cita.')
      return
    }

    // Step 3a: If device is not yet verified for this email, send 6-digit OTP first
    if (!isEmailVerified && !otpSent) {
      const alreadyVerifiedOnServer = await requestOtpCode()
      if (!alreadyVerifiedOnServer) {
        return
      }
    }

    // Step 3b: If OTP box is open, ensure a 6-digit code was entered
    if (!isEmailVerified && otpSent && !/^\d{6}$/.test(otpCode.trim())) {
      setFormError('Ingresa el código de 6 dígitos que enviamos a tu correo.')
      return
    }

    try {
      setSubmitting(true)
      const res = await fetch('/api/booking/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceId: selectedService.id,
          barberId: selectedBarberId,
          date: selectedDate,
          time: selectedTime,
          clientName: clientName.trim(),
          clientEmail: clientEmail.trim(),
          clientPhone: clientPhone.trim(),
          notes: clientNotes.trim() || undefined,
          privacyAccepted,
          otpCode: !isEmailVerified ? otpCode.trim() : undefined,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        if (res.status === 409) {
          setSelectedTime('')
          if (otpSent) {
            setVerifiedEmail(clientEmail.trim().toLowerCase())
            setOtpSent(false)
            setOtpCode('')
            setDemoOtpCode(null)
          }
        }
        if (res.status === 403 && data.requiresVerification) {
          setVerifiedEmail(null)
          if (data.reason === 'expired' || data.reason === 'locked') {
            setOtpCode('')
          }
        }
        throw new Error(data.error || 'Error al procesar la cita.')
      }

      setVerifiedEmail(clientEmail.trim().toLowerCase())
      setOtpSent(false)
      setOtpCode('')
      setDemoOtpCode(null)
      setConfirmedAppointment(data.appointment)
      setCurrentStep('confirm')
    } catch (err: any) {
      setFormError(err.message || 'Ocurrió un error al confirmar tu reserva.')
    } finally {
      setSubmitting(false)
    }
  }

  // Google Calendar Link Generator
  const googleCalendarUrl = useMemo(() => {
    if (!confirmedAppointment) return '#'

    const formatGCalDate = (isoStr: string) => {
      const d = new Date(isoStr)
      return d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
    }

    const startGCal = formatGCalDate(confirmedAppointment.startTime)
    const endGCal = confirmedAppointment.endTime
      ? formatGCalDate(confirmedAppointment.endTime)
      : startGCal

    const title = encodeURIComponent(`${selectedService.name} - ${businessInfo?.brandName || 'Barbershop'}`)
    const details = encodeURIComponent(`Cita con ${confirmedAppointment.barber?.name || 'Maestro Barbero'}.`)
    const location = encodeURIComponent(businessInfo?.address || 'Barbershop')

    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${startGCal}/${endGCal}&details=${details}&location=${location}`
  }, [confirmedAppointment, selectedService, businessInfo])

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8">
      {/* 1. Stepper Progress Bar */}
      {currentStep !== 'confirm' && (
        <div className="flex items-center justify-between border-b border-atelier-border/60 pb-6 px-1 sm:px-2">
          {/* Step 1 */}
          <button
            type="button"
            onClick={() => setCurrentStep('service')}
            className="flex items-center gap-2 sm:gap-3 text-left group active:scale-95 transition-transform cursor-pointer"
          >
            <div className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-sm flex items-center justify-center text-xs font-semibold overflow-hidden">
              {currentStep === 'service' ? (
                <motion.div
                  layoutId="stepper-active"
                  className="absolute inset-0 bg-atelier-gold rounded-sm"
                  transition={{ type: 'spring', stiffness: 350, damping: 28 }}
                />
              ) : (
                <div className="absolute inset-0 bg-atelier-surface-high rounded-sm" />
              )}
              <span className={`relative z-10 ${currentStep === 'service' ? 'text-stone-950 font-bold' : 'text-atelier-gold'}`}>
                1
              </span>
            </div>
            <div className="hidden sm:block">
              <span className="text-xs uppercase tracking-wider text-atelier-secondary/70 block font-light">
                Paso 1
              </span>
              <span
                className={`text-sm font-medium ${
                  currentStep === 'service' ? 'text-atelier-text' : 'text-atelier-secondary'
                }`}
              >
                Servicio
              </span>
            </div>
          </button>

          <div className="flex-1 h-px bg-atelier-border/50 mx-2 sm:mx-4" />

          {/* Step 2 */}
          <button
            type="button"
            onClick={() => selectedService && setCurrentStep('datetime')}
            disabled={!selectedService}
            className="flex items-center gap-2 sm:gap-3 text-left group disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer active:scale-95 transition-transform"
          >
            <div className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-sm flex items-center justify-center text-xs font-semibold overflow-hidden">
              {currentStep === 'datetime' ? (
                <motion.div
                  layoutId="stepper-active"
                  className="absolute inset-0 bg-atelier-gold rounded-sm"
                  transition={{ type: 'spring', stiffness: 350, damping: 28 }}
                />
              ) : (
                <div className="absolute inset-0 bg-atelier-surface-high rounded-sm" />
              )}
              <span
                className={`relative z-10 ${
                  currentStep === 'datetime'
                    ? 'text-stone-950 font-bold'
                    : selectedTime
                    ? 'text-atelier-gold'
                    : 'text-atelier-secondary'
                }`}
              >
                2
              </span>
            </div>
            <div className="hidden sm:block">
              <span className="text-xs uppercase tracking-wider text-atelier-secondary/70 block font-light">
                Paso 2
              </span>
              <span
                className={`text-sm font-medium ${
                  currentStep === 'datetime' ? 'text-atelier-text' : 'text-atelier-secondary'
                }`}
              >
                Fecha y Turno
              </span>
            </div>
          </button>

          <div className="flex-1 h-px bg-atelier-border/50 mx-2 sm:mx-4" />

          {/* Step 3 */}
          <button
            type="button"
            onClick={() => selectedTime && setCurrentStep('details')}
            disabled={!selectedTime}
            className="flex items-center gap-2 sm:gap-3 text-left group disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer active:scale-95 transition-transform"
          >
            <div className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-sm flex items-center justify-center text-xs font-semibold overflow-hidden">
              {currentStep === 'details' ? (
                <motion.div
                  layoutId="stepper-active"
                  className="absolute inset-0 bg-atelier-gold rounded-sm"
                  transition={{ type: 'spring', stiffness: 350, damping: 28 }}
                />
              ) : (
                <div className="absolute inset-0 bg-atelier-surface-high rounded-sm" />
              )}
              <span
                className={`relative z-10 ${
                  currentStep === 'details' ? 'text-stone-950 font-bold' : 'text-atelier-secondary'
                }`}
              >
                3
              </span>
            </div>
            <div className="hidden sm:block">
              <span className="text-xs uppercase tracking-wider text-atelier-secondary/70 block font-light">
                Paso 3
              </span>
              <span
                className={`text-sm font-medium ${
                  currentStep === 'details' ? 'text-atelier-text' : 'text-atelier-secondary'
                }`}
              >
                Tus Datos
              </span>
            </div>
          </button>
        </div>
      )}

      {/* Steps Transition Container */}
      <AnimatePresence mode="wait">
        {/* ============================================================ */}
        {/* STEP 1: SELECT SERVICE & BARBER                              */}
        {/* ============================================================ */}
      {currentStep === 'service' && (
        <motion.div
          key="step-service"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
          className="space-y-8"
        >
          <div>
            <h2 className="text-2xl sm:text-3xl font-light uppercase text-atelier-text tracking-tight">
              1. Selecciona tu Servicio
            </h2>
            <p className="text-sm text-atelier-secondary font-light mt-1">
              Todos nuestros servicios incluyen diagnóstico y toalla caliente.
            </p>
          </div>

          {/* Services Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {initialServices.map((service) => {
              const isSelected = String(service.id) === String(selectedServiceId)
              return (
                <div
                  key={service.id}
                  onClick={() => setSelectedServiceId(service.id)}
                  className={`p-5 sm:p-6 rounded-sm border cursor-pointer transition-all duration-200 flex flex-col justify-between min-h-[180px] sm:min-h-[220px] active:scale-[0.99] ${
                    isSelected
                      ? 'bg-atelier-surface-low border-atelier-gold shadow-lg shadow-atelier-gold/5'
                      : 'bg-atelier-surface-lowest border-atelier-border hover:border-atelier-gold/50 hover:bg-atelier-surface-low/60'
                  }`}
                >
                  <div className="space-y-2.5 sm:space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-xs uppercase font-medium tracking-wider px-2.5 py-1 bg-atelier-surface-high text-atelier-gold rounded-sm">
                        {service.duration} min
                      </span>
                      {isSelected && (
                        <span className="w-5 h-5 rounded-full bg-atelier-gold text-stone-950 flex items-center justify-center text-xs">
                          ✓
                        </span>
                      )}
                    </div>
                    <h3 className="text-base sm:text-lg font-medium text-atelier-text leading-snug">
                      {service.name}
                    </h3>
                    {service.description && (
                      <p className="text-xs text-atelier-secondary/80 font-light leading-relaxed line-clamp-3">
                        {service.description}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 sm:pt-4 border-t border-atelier-border/40 mt-3 sm:mt-4 flex items-center justify-between">
                    <span className="text-xl sm:text-2xl font-light text-atelier-accent tabular-nums">
                      ${service.price}{' '}
                      <span className="text-xs text-atelier-secondary/70 font-normal">USD</span>
                    </span>
                    <span
                      className={`text-xs font-semibold px-3 py-1.5 rounded-sm transition-colors ${
                        isSelected
                          ? 'bg-atelier-gold text-stone-950'
                          : 'bg-atelier-surface-high text-atelier-text'
                      }`}
                    >
                      {isSelected ? 'Seleccionado' : 'Elegir'}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Barber Preference */}
          {barbers.length > 0 && (
            <div className="bg-atelier-surface-low p-5 sm:p-6 rounded-sm border border-atelier-border space-y-3 sm:space-y-4">
              <label className="text-xs font-medium uppercase tracking-wider text-atelier-secondary block">
                Preferencia de Barbero (Opcional)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedBarberId('any')}
                  className={`p-3.5 text-left rounded-sm border text-xs transition-colors flex items-center gap-3 cursor-pointer active:scale-[0.99] ${
                    selectedBarberId === 'any'
                      ? 'border-atelier-gold bg-atelier-surface-high text-atelier-gold font-medium'
                      : 'border-atelier-border bg-atelier-surface-lowest text-atelier-text hover:border-atelier-gold/40'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border ${
                      selectedBarberId === 'any'
                        ? 'bg-atelier-gold/15 border-atelier-gold/50 text-atelier-gold'
                        : 'bg-atelier-surface-high border-atelier-border text-atelier-gold/80'
                    }`}
                  >
                    <Sparkle size={16} weight="duotone" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="block truncate">Cualquier maestro</span>
                    <span className="block text-[11px] opacity-60 font-normal">Más rápido</span>
                  </div>
                </button>
                {barbers.map((barber) => {
                  const isBarberSelected = selectedBarberId === String(barber.id)
                  const photoUrl = extractMediaUrl(barber.photo)
                  const photoAlt = extractMediaAlt(barber.photo, barber.name)
                  const initials = getInitials(barber.name)

                  return (
                    <button
                      key={barber.id}
                      type="button"
                      onClick={() => setSelectedBarberId(String(barber.id))}
                      className={`p-3.5 text-left rounded-sm border text-xs transition-colors flex items-center gap-3 cursor-pointer active:scale-[0.99] ${
                        isBarberSelected
                          ? 'border-atelier-gold bg-atelier-surface-high text-atelier-gold font-medium'
                          : 'border-atelier-border bg-atelier-surface-lowest text-atelier-text hover:border-atelier-gold/40'
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-full overflow-hidden shrink-0 border flex items-center justify-center ${
                          isBarberSelected
                            ? 'border-atelier-gold/60 bg-atelier-gold/15 text-atelier-gold'
                            : 'border-atelier-border bg-atelier-surface-high text-atelier-secondary'
                        }`}
                      >
                        <FallbackImage
                          src={photoUrl}
                          alt={photoAlt}
                          className="w-full h-full object-cover"
                          loading="lazy"
                          fallbackNode={
                            initials ? (
                              <span
                                aria-hidden="true"
                                className="text-[11px] font-semibold tracking-wider text-atelier-gold"
                              >
                                {initials}
                              </span>
                            ) : (
                              <User size={16} weight="duotone" className="text-atelier-gold" />
                            )
                          }
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="block truncate">{barber.name}</span>
                        {barber.bio && (
                          <span className="block text-[11px] text-atelier-secondary/70 font-light truncate">
                            {barber.bio}
                          </span>
                        )}
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Next Button */}
          <div className="flex justify-end pt-2 sm:pt-4">
            <button
              type="button"
              onClick={() => setCurrentStep('datetime')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-atelier-gold hover:bg-atelier-gold-hover text-stone-950 font-semibold text-xs tracking-wider uppercase transition-colors rounded-sm cursor-pointer active:scale-[0.98]"
            >
              <span>Elegir fecha y horario</span>
              <ArrowRight size={16} weight="bold" />
            </button>
          </div>
        </motion.div>
      )}

      {/* ============================================================ */}
      {/* STEP 2: SELECT DATE & TIME (CALENDAR + TIME SLOTS)          */}
      {/* ============================================================ */}
      {currentStep === 'datetime' && (
        <motion.div
          key="step-datetime"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
          className="space-y-8"
        >
          <div>
            <h2 className="text-2xl sm:text-3xl font-light uppercase text-atelier-text tracking-tight">
              2. Fecha y Horario
            </h2>
            <p className="text-sm text-atelier-secondary font-light mt-1">
              Servicio: <span className="text-atelier-gold font-medium">{selectedService.name}</span> ({selectedService.duration} min) — ${selectedService.price} USD
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
            {/* Interactive Calendar (5 cols) */}
            <div className="lg:col-span-5 bg-atelier-surface-low p-4 sm:p-6 rounded-sm border border-atelier-border space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-atelier-border/50">
                <span className="text-sm font-medium text-atelier-text uppercase tracking-wider">
                  {monthNames[calendarMonth]} {calendarYear}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handlePrevMonth}
                    disabled={calendarYear === new Date().getFullYear() && calendarMonth <= new Date().getMonth()}
                    className="p-2 text-atelier-secondary hover:text-atelier-gold hover:bg-atelier-surface-high rounded-sm transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed active:scale-90"
                    aria-label="Mes anterior"
                  >
                    <ArrowLeft size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextMonth}
                    className="p-2 text-atelier-secondary hover:text-atelier-gold hover:bg-atelier-surface-high rounded-sm transition-colors cursor-pointer active:scale-90"
                    aria-label="Mes siguiente"
                  >
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>

              {/* Day headers */}
              <div className="grid grid-cols-7 text-center text-xs font-medium text-atelier-secondary/60 pb-2">
                <span>D</span>
                <span>L</span>
                <span>M</span>
                <span>M</span>
                <span>J</span>
                <span>V</span>
                <span>S</span>
              </div>

              {/* Day cells */}
              <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
                {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
                  <div key={`empty-${idx}`} className="h-10 sm:h-9" />
                ))}

                {Array.from({ length: daysInMonth }).map((_, idx) => {
                  const dayNum = idx + 1
                  const dayDate = new Date(calendarYear, calendarMonth, dayNum)
                  const dateString = `${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}-${String(
                    dayNum
                  ).padStart(2, '0')}`

                  const today = new Date()
                  today.setHours(0, 0, 0, 0)
                  const isPast = dayDate < today
                  const isSelected = selectedDate === dateString
                  const isSunday = dayDate.getDay() === 0

                  return (
                    <button
                      key={dayNum}
                      type="button"
                      disabled={isPast || isSunday}
                      onClick={() => {
                        setSelectedDate(dateString)
                        setSelectedTime('')
                      }}
                      className={`h-10 sm:h-9 rounded-sm text-xs transition-colors flex items-center justify-center font-medium active:scale-90 ${
                        isSelected
                          ? 'bg-atelier-gold text-stone-950 font-bold shadow-md cursor-pointer'
                          : isPast || isSunday
                          ? 'text-atelier-secondary/30 cursor-not-allowed'
                          : 'text-atelier-text hover:bg-atelier-surface-high hover:text-atelier-gold cursor-pointer'
                      }`}
                    >
                      {dayNum}
                    </button>
                  )
                })}
              </div>

              <div className="pt-2 text-xs text-atelier-secondary/60 font-light flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-atelier-gold shrink-0" />
                <span>Domingos cerrados por mantenimiento de sala.</span>
              </div>
            </div>

            {/* Available Time Slots (7 cols) */}
            <div className="lg:col-span-7 bg-atelier-surface-low p-4 sm:p-6 rounded-sm border border-atelier-border space-y-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-atelier-border/50 gap-2">
                  <span className="text-xs uppercase font-medium tracking-wider text-atelier-secondary truncate">
                    Turnos disponibles para {selectedDate}
                  </span>
                  {selectedTime && (
                    <span className="text-xs font-semibold text-atelier-gold shrink-0">
                      Hora: {selectedTime}
                    </span>
                  )}
                </div>

                {loadingSlots ? (
                  <div className="py-12 flex flex-col items-center justify-center gap-3 text-atelier-secondary">
                    <div className="w-6 h-6 border-2 border-atelier-gold border-t-transparent rounded-full animate-spin" />
                    <span className="text-xs font-light">Consultando disponibilidad...</span>
                  </div>
                ) : slotsError ? (
                  <div className="py-10 text-center text-xs text-red-400 font-light">
                    {slotsError}
                  </div>
                ) : availableSlots.length > 0 ? (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 pt-4 max-h-[300px] overflow-y-auto pr-1">
                    {availableSlots.map((slot) => {
                      const isSlotSelected = selectedTime === slot
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setSelectedTime(slot)}
                          className={`p-2.5 sm:p-3 text-center text-xs rounded-sm border font-medium transition-all cursor-pointer active:scale-95 ${
                            isSlotSelected
                              ? 'bg-atelier-gold border-atelier-gold text-stone-950 font-bold shadow-md'
                              : 'bg-atelier-surface-lowest border-atelier-border text-atelier-text hover:border-atelier-gold/60 hover:text-atelier-gold'
                          }`}
                        >
                          {slot}
                        </button>
                      )
                    })}
                  </div>
                ) : (
                  <div className="py-12 text-center text-xs text-atelier-secondary/70 font-light space-y-1.5">
                    <p>No hay turnos disponibles para esta fecha.</p>
                    {minLeadTimeMinutes > 0 && (
                      <p className="text-[11px] text-atelier-secondary/60">
                        Las citas requieren al menos {formatLeadTimeLabel(minLeadTimeMinutes)} de anticipación.
                      </p>
                    )}
                    <p className="text-atelier-gold/80">Por favor selecciona otro día en el calendario.</p>
                  </div>
                )}

                {availableSlots.length > 0 && minLeadTimeMinutes > 0 && (
                  <p className="pt-4 text-[11px] text-atelier-secondary/60 font-light flex items-center gap-1.5">
                    <Clock size={13} className="text-atelier-gold shrink-0" />
                    <span>
                      Reserva con al menos {formatLeadTimeLabel(minLeadTimeMinutes)} de anticipación.
                    </span>
                  </p>
                )}
              </div>

              {/* Step 2 Actions */}
              <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 pt-6 border-t border-atelier-border/40 mt-4">
                <button
                  type="button"
                  onClick={() => setCurrentStep('service')}
                  className="w-full sm:w-auto text-xs text-atelier-secondary hover:text-atelier-text transition-colors py-2.5 sm:py-0 text-center cursor-pointer"
                >
                  ← Cambiar servicio
                </button>
                <button
                  type="button"
                  disabled={!selectedTime}
                  onClick={() => setCurrentStep('details')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-atelier-gold hover:bg-atelier-gold-hover text-stone-950 font-semibold text-xs tracking-wider uppercase transition-colors rounded-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98]"
                >
                  <span>Continuar a tus datos</span>
                  <ArrowRight size={16} weight="bold" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* ============================================================ */}
      {/* STEP 3: CLIENT DETAILS & CONFIRMATION FORM                   */}
      {/* ============================================================ */}
      {currentStep === 'details' && (
        <motion.form
          key="step-details"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
          onSubmit={handleConfirmBooking}
          className="space-y-8"
        >
          <div>
            <h2 className="text-2xl sm:text-3xl font-light uppercase text-atelier-text tracking-tight">
              3. Tus Datos de Reserva
            </h2>
            <p className="text-sm text-atelier-secondary font-light mt-1">
              Enviaremos los detalles de confirmación a tu correo y WhatsApp.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
            {/* Form Fields (7 cols) */}
            <div className="lg:col-span-7 bg-atelier-surface-low p-5 sm:p-8 rounded-sm border border-atelier-border space-y-4 sm:space-y-5">
              {formError && (
                <div className="p-3 bg-red-950/40 border border-red-500/40 text-red-300 text-xs rounded-sm">
                  {formError}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-medium uppercase tracking-wider text-atelier-secondary block">
                  Nombre Completo *
                </label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="ej. Carlos Benítez"
                  autoCapitalize="words"
                  enterKeyHint="next"
                  className="w-full bg-atelier-surface-lowest border border-atelier-border p-3 text-base sm:text-sm text-atelier-text focus:outline-none focus:border-atelier-gold rounded-sm transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-medium uppercase tracking-wider text-atelier-secondary block">
                      Correo Electrónico *
                    </label>
                    {isEmailVerified && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-atelier-gold">
                        <CheckCircle size={12} weight="fill" />
                        <span>Verificado</span>
                      </span>
                    )}
                  </div>
                  <input
                    type="email"
                    required
                    value={clientEmail}
                    onChange={(e) => {
                      setClientEmail(e.target.value)
                      setOtpSent(false)
                      setOtpCode('')
                      setDemoOtpCode(null)
                    }}
                    placeholder="carlos@ejemplo.com"
                    autoCapitalize="none"
                    autoCorrect="off"
                    enterKeyHint="next"
                    className="w-full bg-atelier-surface-lowest border border-atelier-border p-3 text-base sm:text-sm text-atelier-text focus:outline-none focus:border-atelier-gold rounded-sm transition-colors"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium uppercase tracking-wider text-atelier-secondary block">
                    Teléfono / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    inputMode="tel"
                    enterKeyHint="next"
                    maxLength={10}
                    minLength={10}
                    placeholder="09 123 4567"
                    className="w-full bg-atelier-surface-lowest border border-atelier-border p-3 text-base sm:text-sm text-atelier-text focus:outline-none focus:border-atelier-gold rounded-sm transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium uppercase tracking-wider text-atelier-secondary block">
                  Notas o comentarios especiales (Opcional)
                </label>
                <textarea
                  rows={3}
                  value={clientNotes}
                  onChange={(e) => setClientNotes(e.target.value)}
                  enterKeyHint="done"
                  placeholder="Indica cualquier preferencia de corte o indicación..."
                  className="w-full bg-atelier-surface-lowest border border-atelier-border p-3 text-base sm:text-sm text-atelier-text focus:outline-none focus:border-atelier-gold rounded-sm transition-colors resize-none disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>

              <label className="flex items-start gap-3 pt-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  required
                  checked={privacyAccepted}
                  onChange={(e) => setPrivacyAccepted(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded-sm border border-atelier-border bg-atelier-surface-lowest accent-atelier-gold cursor-pointer shrink-0"
                />
                <span className="text-xs text-atelier-secondary/90 font-light leading-relaxed">
                  He leído y acepto la{' '}
                  <Link
                    href="/privacidad"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-atelier-gold hover:underline underline-offset-2 font-medium cursor-pointer"
                  >
                    Política de Privacidad
                  </Link>{' '}
                  para el tratamiento de mis datos de reserva. *
                </span>
              </label>

              {/* 6-Digit Email Verification Box (Only shown on unverified devices) */}
              <AnimatePresence initial={false}>
                {!isEmailVerified && otpSent && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, y: -6, height: 0 }}
                    transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="p-4 sm:p-5 rounded-sm bg-atelier-surface-lowest border border-atelier-gold/50 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-atelier-gold">
                            <EnvelopeSimple size={14} weight="bold" />
                            <span>Verifica tu correo</span>
                          </span>
                          <p className="text-xs text-atelier-secondary font-light leading-relaxed">
                            {demoOtpCode ? (
                              <>
                                <strong className="text-atelier-gold font-semibold">Modo Demo:</strong>{' '}
                                los correos están simulados. Usa el código{' '}
                                <strong className="font-mono text-atelier-text font-semibold tracking-widest">
                                  {demoOtpCode}
                                </strong>{' '}
                                para confirmar tu reserva.
                              </>
                            ) : (
                              <>
                                Enviamos un código de 6 dígitos a{' '}
                                <strong className="text-atelier-text font-medium">{clientEmail.trim()}</strong>.
                                Solo te lo pediremos esta vez en este dispositivo.
                              </>
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                        <input
                          type="text"
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          pattern="[0-9]*"
                          maxLength={6}
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                          placeholder="000000"
                          aria-label="Código de verificación de 6 dígitos"
                          className="w-full sm:w-44 bg-atelier-surface-low border border-atelier-gold/60 p-3 text-center font-mono text-lg tracking-[0.35em] text-atelier-gold focus:outline-none focus:border-atelier-gold rounded-sm"
                        />
                        <button
                          type="button"
                          disabled={sendingOtp || otpCooldown > 0}
                          onClick={requestOtpCode}
                          className="text-xs text-atelier-secondary hover:text-atelier-gold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed py-1 text-left sm:text-center"
                        >
                          {sendingOtp
                            ? 'Enviando...'
                            : otpCooldown > 0
                            ? `Reenviar código en ${otpCooldown}s`
                            : 'Reenviar código'}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="pt-3 flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={submitting || sendingOtp}
                  onClick={() => setCurrentStep('datetime')}
                  className="w-full sm:w-auto text-xs text-atelier-secondary hover:text-atelier-text transition-colors py-2 text-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  ← Cambiar fecha u hora
                </button>
                <button
                  type="submit"
                  disabled={submitting || sendingOtp || !privacyAccepted}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-atelier-gold hover:bg-atelier-gold-hover text-stone-950 font-bold text-xs tracking-wider uppercase transition-colors rounded-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]"
                >
                  {submitting || sendingOtp ? (
                    <>
                      <div className="w-4 h-4 border-2 border-stone-950 border-t-transparent rounded-full animate-spin" />
                      <span>{sendingOtp ? 'Enviando código...' : 'Confirmando...'}</span>
                    </>
                  ) : !isEmailVerified && !otpSent ? (
                    <>
                      <span>Enviar código y continuar</span>
                      <EnvelopeSimple size={16} weight="bold" />
                    </>
                  ) : !isEmailVerified && otpSent ? (
                    <>
                      <span>Verificar y Confirmar Cita</span>
                      <CheckCircle size={16} weight="bold" />
                    </>
                  ) : (
                    <>
                      <span>Confirmar Cita</span>
                      <CheckCircle size={16} weight="bold" />
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Summary Card (5 cols) */}
            <div className="lg:col-span-5 bg-atelier-surface-lowest p-6 rounded-sm border border-atelier-border space-y-6">
              <h3 className="text-xs uppercase tracking-wider font-semibold text-atelier-gold pb-3 border-b border-atelier-border/50">
                Resumen de tu Turno
              </h3>

              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-xs text-atelier-secondary/70 block font-light">Servicio</span>
                    <span className="text-sm font-medium text-atelier-text">{selectedService.name}</span>
                  </div>
                  <span className="text-lg font-light text-atelier-accent tabular-nums">
                    ${selectedService.price} USD
                  </span>
                </div>

                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-xs text-atelier-secondary/70 block font-light">Fecha y Hora</span>
                    <span className="text-sm font-medium text-atelier-text">
                      {selectedDate} a las {selectedTime}
                    </span>
                  </div>
                  <span className="text-xs text-atelier-gold font-medium bg-atelier-surface-high px-2 py-1 rounded-sm">
                    {selectedService.duration} min
                  </span>
                </div>

                {selectedBarber && (
                  <div>
                    <span className="text-xs text-atelier-secondary/70 block font-light">Barbero</span>
                    <span className="text-sm font-medium text-atelier-text">{selectedBarber.name}</span>
                  </div>
                )}

                {businessInfo?.address && (
                  <div>
                    <span className="text-xs text-atelier-secondary/70 block font-light">Ubicación</span>
                    <span className="text-xs text-atelier-secondary font-light">{businessInfo.address}</span>
                  </div>
                )}
              </div>

              <div className="p-4 bg-atelier-surface-high/60 rounded-sm text-xs text-atelier-secondary/80 font-light leading-relaxed">
                🛡️ Cancelación y reprogramación gratuita hasta 2 horas antes de tu turno.
              </div>
            </div>
          </div>
        </motion.form>
      )}

      {/* ============================================================ */}
      {/* STEP 4: CONFIRMATION SUCCESS SCREEN                          */}
      {/* ============================================================ */}
      {currentStep === 'confirm' && confirmedAppointment && (
        <motion.div
          key="step-confirm"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', duration: 0.45, bounce: 0.15 }}
          className="bg-atelier-surface-low p-6 sm:p-12 rounded-sm border border-atelier-border text-center space-y-6 sm:space-y-8 max-w-2xl mx-auto"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.12, duration: 0.4, bounce: 0.35 }}
            className="w-14 h-14 sm:w-16 sm:h-16 bg-atelier-gold text-stone-950 rounded-full flex items-center justify-center mx-auto shadow-xl shadow-atelier-gold/10"
          >
            <CheckCircle size={32} weight="bold" />
          </motion.div>

          <div className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-atelier-gold block">
              ¡Turno Confirmado con Éxito!
            </span>
            <h2 className="text-2xl sm:text-3xl font-light uppercase text-atelier-text tracking-tight">
              Te esperamos en el sillón
            </h2>
            <p className="text-xs sm:text-sm text-atelier-secondary font-light max-w-md mx-auto">
              Hemos registrado tu cita correctamente. Recibirás un correo y recordatorio por WhatsApp con las indicaciones.
            </p>
          </div>

          {/* Appointment Ticket Details */}
          <div className="bg-atelier-surface-lowest p-5 sm:p-6 rounded-sm border border-atelier-border/80 text-left space-y-3.5 sm:space-y-4 max-w-md mx-auto">
            <div className="flex justify-between items-center pb-3 border-b border-atelier-border/50 text-xs">
              <span className="text-atelier-secondary/70 font-light">Código de Reserva</span>
              <span className="font-mono text-atelier-gold font-bold">#{confirmedAppointment.id}</span>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-atelier-secondary/70 font-light">Servicio:</span>
                <span className="font-medium text-atelier-text">{confirmedAppointment.service?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-atelier-secondary/70 font-light">Fecha y Hora:</span>
                <span className="font-medium text-atelier-gold">
                  {confirmedAppointment.date} — {confirmedAppointment.time} hs
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-atelier-secondary/70 font-light">Barbero asignado:</span>
                <span className="font-medium text-atelier-text">{confirmedAppointment.barber?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-atelier-secondary/70 font-light">Cliente:</span>
                <span className="font-medium text-atelier-text">{confirmedAppointment.client?.name}</span>
              </div>
            </div>
          </div>

          {/* Digital Loyalty Card Preview */}
          {confirmedAppointment.loyalty?.enabled && (
            <div className="max-w-md mx-auto">
              <LoyaltyCard
                brandName={businessInfo?.brandName}
                clientName={confirmedAppointment.client?.name || clientName}
                stamps={confirmedAppointment.loyalty.stamps || 0}
                stampsGoal={confirmedAppointment.loyalty.stampsGoal || 5}
                rewardTitle={confirmedAppointment.loyalty.rewardTitle || 'Corte de cortesía gratis'}
                rewardDescription={confirmedAppointment.loyalty.rewardDescription}
                totalVisits={confirmedAppointment.loyalty.totalVisits || 0}
                rewardsRedeemed={confirmedAppointment.loyalty.rewardsRedeemed || 0}
                cardUrl={confirmedAppointment.loyalty.cardUrl}
                cardPath={confirmedAppointment.loyalty.cardPath}
                hasPendingVisit
                compact
              />
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <a
              href={googleCalendarUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-atelier-gold hover:bg-atelier-gold-hover text-stone-950 text-xs font-semibold uppercase tracking-wider rounded-sm transition-colors cursor-pointer active:scale-[0.98]"
            >
              <CalendarBlank size={16} weight="bold" />
              <span>Añadir a Google Calendar</span>
            </a>
            <Link
              href="/"
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 bg-atelier-surface-high hover:bg-atelier-surface-highest text-atelier-text text-xs font-medium uppercase tracking-wider rounded-sm transition-colors border border-atelier-border cursor-pointer active:scale-[0.98]"
            >
              <span>Volver a la página principal</span>
            </Link>
          </div>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  )
}
