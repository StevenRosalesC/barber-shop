import React from 'react'
import {
  ArrowUpRightIcon as ArrowUpRight,
  ScissorsIcon as Scissors,
} from '@phosphor-icons/react/dist/ssr'
import type { LookbookItem, LookbookSectionProps } from '@/types/landing'
import { FALLBACK_MEDIA, extractMediaAlt, extractMediaUrl } from '@/lib/mediaFallback'
import { FallbackImage } from '@/components/media/FallbackImage'

export type { LookbookItem, LookbookSectionProps }

const defaultItems: LookbookItem[] = [
  {
    styleTag: 'Mid Taper Fade y Textura',
    subtitle: 'Acabado mate con fijación suave',
    image: FALLBACK_MEDIA.lookbook[0],
  },
  {
    styleTag: 'Ritual de Barba Completa',
    subtitle: 'Líneas angulares y volumen pulido',
    image: FALLBACK_MEDIA.lookbook[1],
  },
  {
    styleTag: 'Crop Top y Contornos',
    subtitle: 'Estructura moderna y fácil peinado',
    image: FALLBACK_MEDIA.lookbook[2],
  },
  {
    styleTag: 'Clásico Ejecutivo a Tijera',
    subtitle: 'Armonía morfológica intemporal',
    image: FALLBACK_MEDIA.lookbook[3],
  },
]

function LookbookCardFallback({ label }: { label: string }) {
  return (
    <div
      role="img"
      aria-label={label}
      className="w-full h-full bg-[radial-gradient(circle_at_50%_35%,_rgba(212,155,66,0.14)_0%,_rgba(24,23,26,0.96)_70%)] flex flex-col items-center justify-center gap-3 pb-14"
    >
      <div className="w-14 h-14 rounded-full border border-atelier-gold/30 bg-atelier-surface-lowest/70 flex items-center justify-center text-atelier-gold/80">
        <Scissors size={26} weight="duotone" />
      </div>
      <span className="text-[10px] uppercase tracking-[0.22em] text-atelier-gold/60 font-medium">
        Atelier Lookbook
      </span>
    </div>
  )
}

export function LookbookSection({
  title = 'Lookbook de Precisión',
  instagramHandle = '@atelier.barbershop',
  instagramUrl = 'https://instagram.com',
  items,
}: LookbookSectionProps) {
  const displayItems = items && items.length > 0 ? items : defaultItems

  return (
    <section id="lookbook" className="w-full bg-atelier-bg py-16 sm:py-32 px-4 sm:px-6 lg:px-10">
      <div className="max-w-6xl mx-auto space-y-8 sm:space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2">
          <div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl uppercase tracking-tight text-atelier-text font-normal">
              {title}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-atelier-secondary/80 font-light">
              Portafolio fotográfico de cortes de autor y rituales realizados en sala.
            </p>
          </div>

          <a
            href={instagramUrl || 'https://instagram.com'}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs font-medium text-atelier-secondary hover:text-atelier-accent transition-colors self-start md:self-auto py-1"
          >
            <span>Seguir en Instagram</span>
            <span className="text-atelier-accent font-semibold">{instagramHandle}</span>
            <ArrowUpRight size={16} />
          </a>
        </div>

        {/* 4-Column Editorial Lookbook Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {displayItems.map((item, idx) => {
            const imageUrl = extractMediaUrl(item.image)
            const fallbackImageUrl = FALLBACK_MEDIA.lookbook[idx % FALLBACK_MEDIA.lookbook.length]
            const imageAlt = extractMediaAlt(
              item.image,
              item.styleTag || `Corte de precisión ${idx + 1}`,
            )

            return (
              <div
                key={item.id || idx}
                className="group relative overflow-hidden bg-atelier-surface-low aspect-[4/5] flex flex-col justify-end p-5 sm:p-6 rounded-sm"
              >
                <div className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-105">
                  <FallbackImage
                    src={imageUrl}
                    fallbackSrc={fallbackImageUrl}
                    alt={imageAlt}
                    className="w-full h-full object-cover filter contrast-110 sm:grayscale sm:contrast-125 sm:group-hover:grayscale-0 sm:group-hover:contrast-100 transition-[filter,transform] duration-500"
                    loading="lazy"
                    fallbackNode={<LookbookCardFallback label={imageAlt} />}
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-atelier-surface-lowest via-atelier-surface-lowest/60 to-transparent pointer-events-none" />

                <div className="relative z-10 space-y-1">
                  <h3 className="text-base font-medium text-atelier-text">
                    {item.styleTag || 'Corte Atelier'}
                  </h3>
                  <p className="text-xs text-atelier-secondary/80 font-light">
                    {item.subtitle || 'Corte de precisión y acabado natural'}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
