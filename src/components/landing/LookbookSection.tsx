import React from 'react'
import { ArrowUpRightIcon as ArrowUpRight } from '@phosphor-icons/react/dist/ssr'
import type { LookbookItem, LookbookSectionProps } from '@/types/landing'

export type { LookbookItem, LookbookSectionProps }

const defaultItems: LookbookItem[] = [
  {
    styleTag: 'Mid Taper Fade y Textura',
    subtitle: 'Acabado mate con fijación suave',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuChUUnsk0MmLyPdQ2EtStC3_XhCf8cH4Bz4EW_tzNl5MqWrrbrbz_M5Gxq0RiA8KJY0A0aERb9mQ4BpmnFWlneTe_rv2wpOWUOrCvF_wuU9qlxmsiJNuyK1NQfEAjSIFWQUB5MSc2mxclzrp3xLeJKyV0zHNjsfvAkxssEyTEYIn02D6DFJKGOFka4OP7mu44m4sOluBZlmlCLirsRmbnZENtRxq4L5YpiCEQUVBDBe',
  },
  {
    styleTag: 'Ritual de Barba Completa',
    subtitle: 'Líneas angulares y volumen pulido',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCr1sF6bXNoYu7KYyXN7jJ1FeLqQBtXOVNcM8eDWwb2csHoS7CR3CPjQFCd3s5wdXDGQzRiaQQ8Qbg87iGVpVRzzDomLiJr_5EEWDKTpkTbshbMjnZ7GxNOd1T8N1XZZuK_PuTWqGHUnZYJz0sPQwVBlAbnI27wRLB90u43qvnQ52zLRi5W--HB9aMSudaP6tg3YCZBhOQH2cNb4zvFHQE2dJJT5kS052uJSOdetsze',
  },
  {
    styleTag: 'Crop Top y Contornos',
    subtitle: 'Estructura moderna y fácil peinado',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAKywy_rWLlGOqEMYfudAFenGuUz9BWE0KVV8otb-dIhb38jZZ7q74yUol-RZ_2mzC0ts4wlyKmy_8Xw8mfvxy95l0U_njR7Kg79f6qefIPZej_Wgras62HhiMVxq3bAGTbOPUhjItEqrcPpf-12fyyr6psXGy2Ma2v0sl5GneIJ3buqj0OwVYzURpgbaq3jLBCuMUXZUHNH3LZaesxY6oOYpVswzeGgTWl7wj0vYsH',
  },
  {
    styleTag: 'Clásico Ejecutivo a Tijera',
    subtitle: 'Armonía morfológica intemporal',
    image:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCJFzSeZ-sdoJcw0Bu1JpYJJ3x7-m8NTuEaZMg_Y2pLA1kqORsDWEqJ3w5T0W98AK3ljMMN7qkL_5t8z1f9y1oPMdGZNqrqffhq81XE2S7FbmT1VnD_-3NwILVSt1mRvq6ItlSOQ7jbJ5h8YLIFki8Tv_XI9tM3pkTu3fJ3BSPx9bE74b-ic0rD9XVFo2Lq2IqpBYX7NtOBztP-RUT6rCWYub__FzJjY8pMWDnTwTZd',
  },
]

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
            const mediaObj = typeof item.image === 'object' && item.image !== null ? item.image : null
            const imageUrl =
              typeof item.image === 'string'
                ? item.image
                : mediaObj?.url || defaultItems[idx % defaultItems.length].image
            const imageAlt = mediaObj?.alt || item.styleTag || `Corte de precisión ${idx + 1}`

            return (
              <div
                key={item.id || idx}
                className="group relative overflow-hidden bg-atelier-surface-low aspect-[4/5] flex flex-col justify-end p-5 sm:p-6 rounded-sm"
              >
                <div className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-105">
                  <img
                    src={imageUrl as string}
                    alt={imageAlt}
                    className="w-full h-full object-cover filter contrast-110 sm:grayscale sm:contrast-125 sm:group-hover:grayscale-0 sm:group-hover:contrast-100 transition-[filter,transform] duration-500"
                    loading="lazy"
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
