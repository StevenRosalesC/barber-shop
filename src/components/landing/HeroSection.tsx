'use client'

import React from 'react'
import { motion } from 'motion/react'
import type { HeroSectionProps } from '@/types/landing'
import { FALLBACK_MEDIA, extractMediaAlt, extractMediaUrl } from '@/lib/mediaFallback'
import { FallbackImage } from '@/components/media/FallbackImage'
import { BarberEmblemFallback } from '@/components/media/BarberEmblemFallback'

function HeroAtmosphericFallback() {
  return (
    <div
      aria-hidden="true"
      className="w-full h-full bg-[radial-gradient(ellipse_at_top,_rgba(212,155,66,0.16)_0%,_rgba(19,19,21,0.92)_55%,_#0e0e10_100%)]"
    />
  )
}

export function HeroSection({
  title = 'UNA EXPERIENCIA ÚNICA DE BARBERÍA',
  subtitle = 'Cortes de precisión arquitectónica y ritual tradicional de toalla caliente en un santuario diseñado para el caballero contemporáneo.',
  primaryCtaLabel = 'Reservar cita',
  primaryCtaUrl = '/booking',
  secondaryCtaLabel = 'Explorar servicios',
  secondaryCtaUrl = '#servicios',
  backgroundImage,
  mobileImage,
  emblemImage,
}: HeroSectionProps) {
  const desktopBgUrl = extractMediaUrl(backgroundImage)
  const mobileBgUrl = extractMediaUrl(mobileImage)
  const emblemUrl = extractMediaUrl(emblemImage)

  const desktopBgAlt = extractMediaAlt(backgroundImage, 'Interior de barbería clásica')
  const mobileBgAlt = extractMediaAlt(mobileImage, desktopBgAlt)
  const emblemAlt = extractMediaAlt(emblemImage, 'Emblema de la barbería')

  return (
    <section className="relative w-full min-h-[100svh] overflow-hidden bg-atelier-surface-lowest px-4 sm:px-6 lg:px-10 pt-28 pb-16 sm:py-28 flex flex-col items-center justify-center text-center">
      {/* Atmospheric Background Image with Moody Overlays & Local Fallback */}
      <div className="absolute inset-0 pointer-events-none">
        {mobileBgUrl ? (
          <>
            <FallbackImage
              src={mobileBgUrl}
              fallbackSrc={desktopBgUrl || FALLBACK_MEDIA.heroBg}
              alt={mobileBgAlt}
              className="sm:hidden w-full h-full object-cover object-center filter brightness-75 contrast-110"
              fallbackNode={<HeroAtmosphericFallback />}
            />
            <FallbackImage
              src={desktopBgUrl}
              fallbackSrc={FALLBACK_MEDIA.heroBg}
              alt={desktopBgAlt}
              className="hidden sm:block w-full h-full object-cover object-center filter brightness-75 contrast-110"
              fallbackNode={<HeroAtmosphericFallback />}
            />
          </>
        ) : (
          <FallbackImage
            src={desktopBgUrl}
            fallbackSrc={FALLBACK_MEDIA.heroBg}
            alt={desktopBgAlt}
            className="w-full h-full object-cover object-center filter brightness-75 contrast-110"
            fallbackNode={<HeroAtmosphericFallback />}
          />
        )}
        <div className="absolute inset-0 bg-atelier-surface-lowest/75" />
        <div className="absolute inset-0 bg-gradient-to-t from-atelier-bg via-transparent to-black/60" />
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center text-center max-w-4xl mx-auto w-full pt-2 sm:pt-6">
        {/* Centered Retro Barber Emblem (custom media or crisp SVG fallback) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
          className="mb-4 sm:mb-6 flex flex-col items-center"
        >
          <div className="relative flex items-center justify-center">
            <div className="absolute inset-0 blur-2xl bg-black/50 scale-125 -z-10 rounded-full" />
            <FallbackImage
              src={emblemUrl}
              alt={emblemAlt}
              className="w-20 sm:w-28 lg:w-32 h-auto object-contain filter drop-shadow-[0_12px_24px_rgba(0,0,0,0.85)] drop-shadow-[0_4px_8px_rgba(0,0,0,0.5)]"
              fallbackNode={<BarberEmblemFallback label={emblemAlt} />}
            />
          </div>
        </motion.div>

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
