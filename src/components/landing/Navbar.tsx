'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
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
    { label: 'Servicios', href: '#servicios' },
    { label: 'Experiencia', href: '#experiencia' },
    { label: 'Lookbook', href: '#lookbook' },
    { label: 'Opiniones', href: '#testimonios' },
    { label: 'Preguntas', href: '#faq' },
  ]

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-200 ${
        scrolled ? 'bg-atelier-bg/95' : 'bg-atelier-bg/85'
      }`}
    >
      <div className="h-20 max-w-7xl mx-auto px-6 lg:px-10 flex items-center justify-between">
        {/* Brand identity */}
        <Link href="/" className="flex items-center gap-3 group">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={brandName || 'Logo'}
              className="h-8 w-auto object-contain"
            />
          ) : (
            <div className="w-9 h-9 rounded-sm bg-atelier-surface-low flex items-center justify-center text-atelier-gold group-hover:bg-atelier-gold group-hover:text-stone-950 transition-colors">
              <Scissors size={20} weight="bold" />
            </div>
          )}
          {showBrandName && (
            <span className="text-lg font-bold tracking-wider uppercase text-white">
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
        <div className="flex items-center gap-4">
          <Link
            href="/booking"
            className="bg-atelier-gold hover:bg-atelier-gold-hover text-stone-950 px-6 py-2.5 text-xs font-semibold transition-colors duration-150 rounded-sm"
          >
            Reservar turno
          </Link>
          <a
            href="/admin"
            title="Panel de administración"
            className="w-8 h-8 rounded-full bg-atelier-surface-high flex items-center justify-center text-stone-300 hover:text-atelier-gold transition-colors"
          >
            <User size={18} weight="bold" />
          </a>

          {/* Mobile menu trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-atelier-text hover:text-atelier-gold transition-colors"
            aria-label="Abrir menú"
          >
            {mobileMenuOpen ? <X size={24} /> : <List size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-atelier-bg px-6 py-6 space-y-4">
          <nav className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-medium text-stone-300 hover:text-atelier-gold transition-colors"
              >
                {link.label}
              </a>
            ))}
            <Link
              href="/booking"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-block text-center mt-2 bg-atelier-gold text-stone-950 font-semibold text-xs py-3 transition-colors rounded-sm"
            >
              Reservar turno
            </Link>
          </nav>
        </div>
      )}
    </header>
  )
}
