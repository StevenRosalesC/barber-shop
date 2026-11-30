'use client'

import React from 'react'
import { motion } from 'motion/react'
import type { HeroSectionProps } from '@/types/landing'

const DEFAULT_HERO_BG =
  'https://lh3.googleusercontent.com/aida/ALJJyrA7quK9bi8GrBAqWAwl8a0kQlVTzi950i0jkMmNUmQ2aP_w8T55BVvo1YHTQp1RYMXyuEp2KUwHXTgQ4FPL7RSKmsXiQe27rRHMBmm_e9vx5ZH1HwiDmENP5fnKkNCD_iIdc7wUfpSSMzPCLMgBnTBMn39b4zVWPFTXT5MmprZGNu8_Y1-Jw1zM1KIz8I2RCH6lKkI32EJT3evXl9D5ea1FU03w8999sR-HE_rmKTZXgQ'

const DEFAULT_EMBLEM =
  'https://lh3.googleusercontent.com/aida/ALJJyrATYoX4mspf-n_GKSWei9SV13WKOT52xcx3Ih-w6VCwvuDQserK7bIdM8zCworDCbtAVKZkwJThh_p58TsMBQcOcF1OWlbyzDhPbjNVOUMG8iUzLIhEKcffJai7MiG6NZsQuEWTozt9_6K9QbKhTTI8ZjM0e_YlTl64qd0zAHePuFuhecqRvR1jseZRCel4V-lRXstgFrDOewsHPf6a1KSXXZQhUypSvs7gg7-LNMvUvg'

export function HeroSection({
  title = 'UNA EXPERIENCIA ÚNICA DE BARBERÍA',
  subtitle = 'Cortes de precisión arquitectónica y ritual tradicional de toalla caliente en un santuario diseñado para el caballero contemporáneo.',
  primaryCtaLabel = 'Reservar cita',
  primaryCtaUrl = '/booking',
  secondaryCtaLabel = 'Explorar servicios',
  secondaryCtaUrl = '#servicios',
  backgroundImage,
  emblemImage,
}: HeroSectionProps) {
  const bgUrl =
    typeof backgroundImage === 'string'
      ? backgroundImage
      : typeof backgroundImage === 'object' && backgroundImage !== null && 'url' in backgroundImage
      ? (backgroundImage.url as string)
      : DEFAULT_HERO_BG

  const emblemUrl =
    typeof emblemImage === 'string'
      ? emblemImage
      : typeof emblemImage === 'object' && emblemImage !== null && 'url' in emblemImage
      ? (emblemImage.url as string)
      : DEFAULT_EMBLEM

  return (
    <section className="relative w-full min-h-[100svh] overflow-hidden bg-atelier-surface-lowest px-4 sm:px-6 lg:px-10 pt-28 pb-16 sm:py-28 flex flex-col items-center justify-center text-center">
      {/* Atmospheric Background Image with Moody Overlays */}
      <div className="absolute inset-0 pointer-events-none">
        <img
          alt="Atmospheric Vintage Barbershop Interior"
          className="w-full h-full object-cover object-center filter brightness-75 contrast-110"
          src={bgUrl}
        />
        <div className="absolute inset-0 bg-atelier-surface-lowest/80" />
        <div className="absolute inset-0 bg-gradient-to-t from-atelier-bg via-transparent to-black/60" />
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center text-center max-w-4xl mx-auto w-full pt-2 sm:pt-6">
        {/* Centered Retro Barber Emblem */}
        {emblemUrl && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
            className="mb-4 sm:mb-6 flex flex-col items-center"
          >
            <div className="relative flex items-center justify-center">
              <div className="absolute inset-0 blur-2xl bg-black/50 scale-125 -z-10 rounded-full" />
              <img
                alt="Barbershop Traditional Grooming Co Emblem"
                className="w-20 sm:w-28 lg:w-32 h-auto object-contain filter drop-shadow-[0_12px_24px_rgba(0,0,0,0.85)] drop-shadow-[0_4px_8px_rgba(0,0,0,0.5)]"
                src={emblemUrl}
              />
            </div>
          </motion.div>
        )}

        {/* Monumental Typography Block */}
        <div className="space-y-3 sm:space-y-4 max-w-3xl mx-auto">
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1, ease: [0.23, 1, 0.32, 1] }}
            className="text-2xl sm:text-5xl lg:text-6xl font-light uppercase tracking-tight text-atelier-text leading-[1.1] sm:leading-[1.05]"
          >
            {title}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className="text-xs sm:text-base lg:text-lg text-atelier-secondary max-w-2xl mx-auto font-light leading-relaxed pt-1"
          >
            {subtitle}
          </motion.p>
        </div>

        {/* Editorial Action Duo */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3, ease: [0.23, 1, 0.32, 1] }}
          className="mt-6 sm:mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 w-full max-w-md"
        >
          <a
            href={primaryCtaUrl || '/booking'}
            className="w-full sm:w-auto min-w-[200px] inline-flex items-center justify-center px-8 py-3.5 bg-atelier-gold hover:bg-atelier-gold-hover text-stone-950 text-xs sm:text-sm font-semibold transition-colors duration-150 rounded-sm active:scale-[0.98]"
          >
            <span>{primaryCtaLabel || 'Reservar cita'}</span>
          </a>
          <a
            href={secondaryCtaUrl || '#servicios'}
            className="w-full sm:w-auto min-w-[200px] inline-flex items-center justify-center px-8 py-3.5 bg-black/40 text-atelier-text text-xs sm:text-sm font-medium hover:bg-white/10 transition-colors duration-150 rounded-sm border border-atelier-border/50 active:scale-[0.98]"
          >
            <span>{secondaryCtaLabel || 'Explorar servicios'}</span>
          </a>
        </motion.div>
      </div>
    </section>
  )
}
