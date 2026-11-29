import React from 'react'
import { StarIcon as Star, CheckCircleIcon as CheckCircle } from '@phosphor-icons/react/dist/ssr'
import type { TestimonialItem, TestimonialsSectionProps } from '@/types/landing'

export type { TestimonialItem, TestimonialsSectionProps }

const defaultItems: TestimonialItem[] = [
  {
    author: 'Alejandro Ramos',
    rating: 5,
    roleOrVisits: 'Cliente frecuente · 24 visitas',
    timeAgo: 'Hace 2 semanas',
    review:
      'Llevo dos años atendiendo mi barba en diferentes ciudades y Atelier está a otro nivel. El afeitado tradicional con toalla caliente no tiene comparación en la zona. La puntualidad es estricta.',
  },
  {
    author: 'David Castillo',
    rating: 5,
    roleOrVisits: 'Arquitecto · 12 visitas',
    timeAgo: 'Hace 1 mes',
    review:
      'El ambiente es minimalista, sin música estridente ni ruidos molestos. Es una experiencia de desconexión total. El corte Signature incluye una asesoría visagista que transformó completamente mi perfil.',
  },
  {
    author: 'Esteban Morales',
    rating: 5,
    roleOrVisits: 'Consultor · 18 visitas',
    timeAgo: 'Hace 3 semanas',
    review:
      'El ritual de barba con aceites de cedro y la cerveza de cortesía hacen que cada turno valga cada centavo. Poder reservar por la web sin esperar en recepción es el mejor upgrade de servicio.',
  },
]

export function TestimonialsSection({
  title = 'Testimonios Reales',
  googleReviewUrl = 'https://maps.google.com',
  items,
}: TestimonialsSectionProps) {
  const displayItems = items && items.length > 0 ? items : defaultItems

  return (
    <section id="testimonios" className="w-full bg-atelier-surface-lowest py-16 sm:py-32 px-4 sm:px-6 lg:px-10">
      <div className="max-w-6xl mx-auto space-y-8 sm:space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2">
          <div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl uppercase tracking-tight text-atelier-text font-normal">
              {title}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-atelier-secondary/80 font-light">
              Opiniones auténticas y contrastadas de nuestra comunidad de clientes.
            </p>
          </div>

          <a
            href={googleReviewUrl || 'https://maps.google.com'}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs font-medium text-atelier-secondary hover:text-atelier-gold transition-colors"
          >
            <CheckCircle size={18} weight="fill" className="text-atelier-gold" />
            <span>Verificados en Google Maps</span>
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {displayItems.map((item, idx) => (
            <div
              key={item.id || idx}
              className="p-8 bg-atelier-surface-low flex flex-col justify-between space-y-6 rounded-sm"
            >
              <div className="space-y-4">
                <div className="flex items-center gap-1 text-atelier-gold">
                  {[...Array(item.rating || 5)].map((_, i) => (
                    <Star key={i} size={16} weight="fill" />
                  ))}
                </div>
                <p className="text-sm sm:text-base text-atelier-text font-light leading-relaxed">
                  "{item.review}"
                </p>
              </div>

              <div className="pt-6 bg-atelier-surface-high/40 -mx-8 -mb-8 p-6 mt-6 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-atelier-text">
                    {item.author}
                  </h3>
                  {item.roleOrVisits && (
                    <p className="text-xs text-atelier-secondary/70 font-light mt-0.5">
                      {item.roleOrVisits}
                    </p>
                  )}
                </div>
                {item.timeAgo && (
                  <span className="text-xs text-atelier-secondary/50 font-light">
                    {item.timeAgo}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
