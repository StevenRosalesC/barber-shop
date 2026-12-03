import React from 'react'
import Link from 'next/link'
import { ScissorsIcon as Scissors } from '@phosphor-icons/react/dist/ssr'
import type { FooterProps } from '@/types/landing'

export function Footer({ businessInfo, isBookingPage = false }: FooterProps) {
  const brand = businessInfo?.brandName || 'Barbershop'
  const tagline =
    businessInfo?.tagline ||
    'Santuario de corte y afeitado tradicional. Precisión arquitectónica y cosmética artesanal para el caballero contemporáneo.'
  const address = businessInfo?.address || 'Av. Libertador 4820, Suite 3B'
  const email = businessInfo?.email || 'concierge@atelierbarbershop.com'
  const phone = businessInfo?.phone || '+54 (11) 4892-9100'

  const logoUrl =
    typeof businessInfo?.logo === 'string'
      ? businessInfo.logo
      : typeof businessInfo?.logo === 'object' && businessInfo.logo !== null && 'url' in businessInfo.logo
      ? (businessInfo.logo.url as string)
      : null

  const defaultSchedules = [
    { days: 'Lunes – Viernes', hours: '10:00 — 20:00' },
    { days: 'Sábados', hours: '09:00 — 19:00' },
    { days: 'Domingos', hours: 'Cerrado' },
  ]

  const schedules =
    businessInfo?.schedules && businessInfo.schedules.length > 0
      ? businessInfo.schedules
      : defaultSchedules

  return (
    <footer className="w-full bg-atelier-surface-lowest text-atelier-secondary">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12">
          {/* Brand Column */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-3">
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt={brand}
                  className="h-7 w-auto object-contain"
                />
              ) : (
                <div className="w-7 h-7 rounded bg-atelier-surface-low flex items-center justify-center text-atelier-gold">
                  <Scissors size={18} weight="bold" />
                </div>
              )}
              <span className="text-base font-bold tracking-wider uppercase text-white">
                {brand}<span className="text-atelier-gold">.</span>
              </span>
            </div>
            <p className="text-xs text-atelier-secondary/80 leading-relaxed font-light">
              {tagline}
            </p>
          </div>

          {/* Horarios */}
          <div className="space-y-3">
            <h3 className="text-xs font-medium text-atelier-gold">
              Horarios de atención
            </h3>
            <ul className="text-xs text-atelier-secondary/80 space-y-1.5 font-light">
              {schedules.map((item, idx) => (
                <li key={`${item.days}-${idx}`}>
                  {item.days}: {item.hours}
                </li>
              ))}
            </ul>
          </div>

          {/* Dirección y Contacto */}
          <div className="space-y-3">
            <h3 className="text-xs font-medium text-atelier-gold">
              Dirección y contacto
            </h3>
            <ul className="text-xs text-atelier-secondary/80 space-y-1.5 font-light">
              <li>{address}</li>
              <li>
                <a href={`mailto:${email}`} className="hover:text-white transition-colors">
                  {email}
                </a>
              </li>
              <li>
                <a href={`tel:${phone}`} className="hover:text-white transition-colors">
                  {phone}
                </a>
              </li>
            </ul>
          </div>

          {/* Citas y Consultas */}
          <div className="space-y-3">
            <h3 className="text-xs font-medium text-atelier-gold">
              Citas y consultas
            </h3>
            <p className="text-xs text-atelier-secondary/80 font-light">
              Atención exclusiva por cita previa. Recomendamos reservar con 24 a 48 hs de antelación.
            </p>
            <div className="pt-1">
              {isBookingPage ? (
                phone && (
                  <a
                    href={`tel:${phone}`}
                    className="inline-block bg-atelier-surface-low hover:bg-atelier-gold hover:text-stone-950 text-atelier-text text-xs font-medium px-4 py-2 transition-colors rounded-sm cursor-pointer"
                  >
                    Llamar a recepción
                  </a>
                )
              ) : (
                <Link
                  href="/booking"
                  className="inline-block bg-atelier-surface-low hover:bg-atelier-gold hover:text-stone-950 text-atelier-text text-xs font-medium px-4 py-2 transition-colors rounded-sm cursor-pointer"
                >
                  Agenda tu sesión
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 pb-[calc(2rem+env(safe-area-inset-bottom,0px))] bg-atelier-bg -mx-6 -mb-16 p-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-light text-atelier-secondary/60">
          <p>© {new Date().getFullYear()} {brand} Apothecary. Todos los derechos reservados.</p>
          <div className="flex items-center gap-6 flex-wrap justify-center">
            <a href="/#faq" className="hover:text-atelier-gold transition-colors cursor-pointer">
              Políticas de cancelación
            </a>
            <span>·</span>
            <Link href="/privacidad" className="hover:text-atelier-gold transition-colors cursor-pointer">
              Privacidad
            </Link>
            <span>·</span>
            <Link href="/admin" className="hover:text-atelier-gold transition-colors cursor-pointer">
              Administración
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
