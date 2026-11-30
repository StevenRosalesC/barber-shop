'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'motion/react'
import {
  ScissorsIcon as Scissors,
  ListIcon as List,
  XIcon as X,
  UserIcon as User,
} from '@phosphor-icons/react'
import type { NavLink, NavbarProps } from '@/types/landing'

export function Navbar({
  brandName = 'Barbershop',
  logo,
  showBrandName = true,
}: NavbarProps) {
  const pathname = usePathname()
  const isBookingPage = pathname === '/booking'
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const logoUrl =
    typeof logo === 'string'
      ? logo
      : typeof logo === 'object' && logo !== null && 'url' in logo
      ? (logo.url as string)
      : null

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navLinks: NavLink[] = [
    { label: 'Servicios', href: '/#servicios' },
    { label: 'Experiencia', href: '/#experiencia' },
    { label: 'Lookbook', href: '/#lookbook' },
    { label: 'Opiniones', href: '/#testimonios' },
    { label: 'Preguntas', href: '/#faq' },
  ]

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-200 pt-[env(safe-area-inset-top,0px)] ${
        scrolled
          ? 'bg-atelier-bg/95 backdrop-blur-md shadow-sm border-b border-atelier-border/40'
          : 'bg-atelier-bg/85 backdrop-blur-sm'
      }`}
    >
      <div className="h-16 sm:h-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-2">
        {/* Brand identity */}
        <Link href="/" className="flex items-center gap-2.5 sm:gap-3 group shrink min-w-0">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={brandName || 'Logo'}
              className="h-7 sm:h-8 w-auto object-contain"
            />
          ) : (
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-sm bg-atelier-surface-low flex items-center justify-center text-atelier-gold group-hover:bg-atelier-gold group-hover:text-stone-950 transition-colors shrink-0">
              <Scissors size={18} weight="bold" />
            </div>
          )}
          {showBrandName && (
            <span className="text-base sm:text-lg font-bold tracking-wider uppercase text-white truncate">
              {brandName}<span className="text-atelier-gold">.</span>
            </span>
          )}
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden lg:flex items-center gap-8">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-xs font-medium text-stone-300 hover:text-atelier-gold transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Action button */}
        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          {isBookingPage ? (
            <Link
              href="/"
              className="bg-atelier-surface-high hover:bg-atelier-surface-highest text-stone-200 px-3.5 sm:px-5 py-2 sm:py-2.5 text-[11px] sm:text-xs font-medium transition-colors duration-150 rounded-sm border border-atelier-border cursor-pointer active:scale-95"
            >
              Volver al inicio
            </Link>
          ) : (
            <Link
              href="/booking"
              className="bg-atelier-gold hover:bg-atelier-gold-hover text-stone-950 px-3.5 sm:px-6 py-2 sm:py-2.5 text-[11px] sm:text-xs font-semibold transition-colors duration-150 rounded-sm cursor-pointer active:scale-95"
            >
              Reservar
            </Link>
          )}
          <a
            href="/admin"
            title="Panel de administración"
            className="hidden sm:flex w-8 h-8 rounded-full bg-atelier-surface-high items-center justify-center text-stone-300 hover:text-atelier-gold transition-colors cursor-pointer"
          >
            <User size={18} weight="bold" />
          </a>

          {/* Mobile menu trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-atelier-text hover:text-atelier-gold transition-colors cursor-pointer active:scale-90"
            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
          >
            {mobileMenuOpen ? <X size={22} /> : <List size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -8, height: 0 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className="lg:hidden bg-atelier-surface-lowest/98 backdrop-blur-xl border-b border-atelier-border/80 px-6 py-6 space-y-4 shadow-2xl overflow-hidden"
          >
            <nav className="flex flex-col gap-3.5">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-medium text-stone-300 hover:text-atelier-gold transition-colors py-1 cursor-pointer"
                >
                  {link.label}
                </a>
              ))}
              {isBookingPage ? (
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-block text-center mt-2 bg-atelier-surface-high hover:bg-atelier-surface-highest text-stone-200 font-medium text-xs py-3.5 transition-colors rounded-sm border border-atelier-border cursor-pointer active:scale-[0.98]"
                >
                  Volver al inicio
                </Link>
              ) : (
                <Link
                  href="/booking"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-block text-center mt-2 bg-atelier-gold text-stone-950 font-semibold text-xs py-3.5 transition-colors rounded-sm cursor-pointer active:scale-[0.98]"
                >
                  Reservar turno
                </Link>
              )}
              <div className="pt-3 mt-1 border-t border-atelier-border/40 flex items-center justify-between">
                <span className="text-xs text-atelier-secondary/80 font-light">Acceso para barberos y staff</span>
                <a
                  href="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-xs text-atelier-gold hover:underline flex items-center gap-1.5 font-medium py-1 cursor-pointer"
                >
                  <User size={14} />
                  <span>Panel Admin</span>
                </a>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
