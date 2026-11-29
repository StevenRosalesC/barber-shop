import React from 'react'
import Link from 'next/link'

export function PreFooterCta() {
  return (
    <section className="w-full bg-atelier-surface-low py-12 sm:py-14 px-4 sm:px-6 lg:px-10">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-1 text-center md:text-left">
          <h2 className="text-xl sm:text-2xl font-medium uppercase text-atelier-text tracking-tight">
            Agenda tu cita online
          </h2>
          <p className="text-xs sm:text-sm text-atelier-secondary/80 max-w-lg font-light">
            Elige tu fecha y prepárate para lucir tu mejor estilo con la máxima precisión y comodidad.
          </p>
        </div>
        <Link
          href="/booking"
          className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 bg-atelier-gold hover:bg-atelier-gold-hover text-stone-950 text-xs sm:text-sm font-semibold transition-colors duration-150 shrink-0 rounded-sm active:scale-[0.98]"
        >
          <span>Reservar Cita</span>
        </Link>
      </div>
    </section>
  )
}
